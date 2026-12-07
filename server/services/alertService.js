const db = require('../config/db');
const marketDataService = require('./marketDataService');

class AlertService {
    // --- Watchlist Methods ---

    // Get Watchlist
    async getWatchlist(userId) {
        const snapshot = await db.collection('watchlist').where('userId', '==', userId).get();
        if (snapshot.empty) return [];

        // Assuming one watchlist document per user for simplicity as per plan, 
        // OR multiple documents where each doc is a watched item.
        // Plan said: `watchlist` collection with `userId` and `symbols` array.
        // Let's follow that: 1 doc per user.

        const doc = snapshot.docs[0];
        const data = doc.data();

        // Enrich with current price
        const enriched = [];
        for (const symbol of data.symbols) {
            try {
                const priceData = await marketDataService.getStockPrice(symbol);
                if (priceData) {
                    enriched.push(priceData);
                } else {
                    enriched.push({ symbol, error: 'Stock not found' });
                }
            } catch (err) {
                enriched.push({ symbol, error: 'Failed to fetch price' });
            }
        }
        return enriched;
    }

    // Add to Watchlist
    async addToWatchlist(userId, symbol) {
        symbol = symbol.toUpperCase();
        const watchlistRef = db.collection('watchlist');
        const snapshot = await watchlistRef.where('userId', '==', userId).get();

        if (snapshot.empty) {
            await watchlistRef.add({
                userId,
                symbols: [symbol]
            });
        } else {
            const doc = snapshot.docs[0];
            const data = doc.data();
            if (!data.symbols.includes(symbol)) {
                await doc.ref.update({
                    symbols: [...data.symbols, symbol]
                });
            }
        }
        return { success: true, symbol };
    }

    // Remove from Watchlist
    async removeFromWatchlist(userId, symbol) {
        symbol = symbol.toUpperCase();
        const watchlistRef = db.collection('watchlist');
        const snapshot = await watchlistRef.where('userId', '==', userId).get();

        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            const data = doc.data();
            const newSymbols = data.symbols.filter(s => s !== symbol);
            await doc.ref.update({
                symbols: newSymbols
            });
        }
        return { success: true, symbol };
    }

    // --- Alerts Methods ---

    // Get Alerts
    async getAlerts(userId) {
        const snapshot = await db.collection('alerts').where('userId', '==', userId).get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    // Create Alert
    async createAlert(userId, symbol, targetPrice, condition) {
        // condition: 'ABOVE' or 'BELOW'
        const alert = {
            userId,
            symbol: symbol.toUpperCase(),
            targetPrice: Number(targetPrice),
            condition,
            isActive: true,
            createdAt: new Date().toISOString()
        };
        const res = await db.collection('alerts').add(alert);
        return { id: res.id, ...alert };
    }

    // Delete Alert
    async deleteAlert(alertId, userId) {
        const doc = await db.collection('alerts').doc(alertId).get();
        if (!doc.exists) throw new Error('Alert not found');
        if (doc.data().userId !== userId) throw new Error('Not authorized');

        await db.collection('alerts').doc(alertId).delete();
        return { success: true };
    }

    // Check Alerts (Background Job Logic)
    async checkAlerts() {
        console.log('Checking alerts...');
        const alertsSnapshot = await db.collection('alerts').where('isActive', '==', true).get();

        for (const doc of alertsSnapshot.docs) {
            const alert = doc.data();
            try {
                const stockData = await marketDataService.getStockPrice(alert.symbol);
                if (!stockData) {
                    console.warn(`Could not fetch data for alert ${alert.symbol}, skipping.`);
                    continue;
                }
                const currentPrice = stockData.price;

                let triggered = false;
                if (alert.condition === 'ABOVE' && currentPrice >= alert.targetPrice) triggered = true;
                if (alert.condition === 'BELOW' && currentPrice <= alert.targetPrice) triggered = true;

                if (triggered) {
                    console.log(`ALERT TRIGGERED: ${alert.symbol} is ${alert.condition} ${alert.targetPrice} (Current: ${currentPrice})`);
                    // In a real app, send email/push notification here using userId

                    // Update alert to inactive or update triggeredAt (depending on requirement - one-time or recurring)
                    // Assuming one-time alert for now
                    await db.collection('alerts').doc(doc.id).update({
                        isActive: false,
                        triggeredAt: new Date().toISOString()
                    });
                }
            } catch (err) {
                console.error(`Error checking alert for ${alert.symbol}:`, err.message);
            }
        }
    }
}

module.exports = new AlertService();
