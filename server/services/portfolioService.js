const db = require('../config/db');
const marketDataService = require('./marketDataService');

class PortfolioService {
    // Create a new portfolio
    async createPortfolio(userId, name) {
        const portfolioRef = db.collection('portfolios').doc();
        const portfolio = {
            userId,
            name,
            totalValue: 0,
            totalGainLoss: 0,
            createdAt: new Date().toISOString()
        };
        await portfolioRef.set(portfolio);
        return { id: portfolioRef.id, ...portfolio };
    }

    // Get all portfolios for a user
    async getPortfolios(userId) {
        const snapshot = await db.collection('portfolios').where('userId', '==', userId).get();
        const portfolios = [];

        // We could fetch live values here, but for list view, maybe just return stored values
        // Or do a quick sum if efficient. For now, returning stored structure.
        // Calculate live values for dashboard
        for (const doc of snapshot.docs) {
            const data = doc.data();
            const holdingsSnapshot = await db.collection('holdings').where('portfolioId', '==', doc.id).get();

            let currentTotalValue = 0;
            let currentTotalCost = 0;

            for (const hDoc of holdingsSnapshot.docs) {
                const holding = hDoc.data();
                try {
                    const priceData = await marketDataService.getStockPrice(holding.symbol);
                    if (priceData) {
                        currentTotalValue += (priceData.price * holding.quantity);
                        currentTotalCost += (holding.averageBuyPrice * holding.quantity);
                    }
                } catch (e) {
                    // Ignore price fetch error, use cost basis or 0
                }
            }

            portfolios.push({
                id: doc.id,
                ...data,
                totalValue: currentTotalValue,
                totalGainLoss: currentTotalValue - currentTotalCost,
                holdings: holdingsSnapshot.docs.map(d => d.data()) // Return holdings for analysis
            });
        }
        return portfolios;
    }

    // Get portfolio details with holdings and real-time value
    async getPortfolioDetails(portfolioId) {
        const portfolioDoc = await db.collection('portfolios').doc(portfolioId).get();
        if (!portfolioDoc.exists) throw new Error('Portfolio not found');

        const portfolioData = portfolioDoc.data();
        const holdingsSnapshot = await db.collection('holdings').where('portfolioId', '==', portfolioId).get();

        const holdings = [];
        let currentTotalValue = 0;

        for (const doc of holdingsSnapshot.docs) {
            const holding = doc.data();
            // Fetch live price
            const stockData = await marketDataService.getStockPrice(holding.symbol);
            const currentPrice = stockData.price;
            const currentValue = currentPrice * holding.quantity;
            const gainLoss = currentValue - (holding.averageBuyPrice * holding.quantity);

            currentTotalValue += currentValue;

            holdings.push({
                id: doc.id,
                ...holding,
                currentPrice,
                currentValue,
                gainLoss,
                gainLossPercent: (gainLoss / (holding.averageBuyPrice * holding.quantity)) * 100
            });
        }

        // Update portfolio total in DB (fire and forget or await)
        await db.collection('portfolios').doc(portfolioId).update({
            totalValue: currentTotalValue
        });

        return {
            id: portfolioId,
            ...portfolioData,
            totalValue: currentTotalValue,
            holdings
        };
    }

    // Buy Stock
    async addHolding(userId, portfolioId, symbol, quantity, price) {
        const holdingRef = db.collection('holdings');
        const query = await holdingRef
            .where('portfolioId', '==', portfolioId)
            .where('symbol', '==', symbol)
            .get();

        let holdingId;

        if (query.empty) {
            // New holding
            const newDoc = await holdingRef.add({
                portfolioId,
                userId,
                symbol: symbol.toUpperCase(),
                stockName: symbol.toUpperCase(), // In real app, fetch name
                quantity,
                averageBuyPrice: price,
                sector: marketDataService.getSector(symbol)
            });
            holdingId = newDoc.id;
        } else {
            // Update existing holding (calculate new average)
            const doc = query.docs[0];
            const data = doc.data();
            const totalCost = (data.quantity * data.averageBuyPrice) + (quantity * price);
            const newQuantity = data.quantity + quantity;
            const newAvg = totalCost / newQuantity;

            await doc.ref.update({
                quantity: newQuantity,
                averageBuyPrice: newAvg
            });
            holdingId = doc.id;
        }

        // Record Transaction
        const portfolioDoc = await db.collection('portfolios').doc(portfolioId).get();
        const portfolioName = portfolioDoc.exists ? portfolioDoc.data().name : 'Unknown';

        await db.collection('transactions').add({
            portfolioId,
            portfolioName,
            userId,
            symbol: symbol.toUpperCase(),
            type: 'BUY',
            quantity,
            price,
            date: new Date().toISOString()
        });

        return { success: true, holdingId };
    }

    // Sell Stock
    async removeHolding(userId, portfolioId, symbol, quantity, price) {
        const holdingRef = db.collection('holdings');
        const query = await holdingRef
            .where('portfolioId', '==', portfolioId)
            .where('symbol', '==', symbol)
            .get();

        if (query.empty) throw new Error('Holding not found');

        const doc = query.docs[0];
        const data = doc.data();

        if (data.quantity < quantity) throw new Error('Not enough shares to sell');

        const newQuantity = data.quantity - quantity;

        if (newQuantity === 0) {
            await doc.ref.delete();
        } else {
            await doc.ref.update({ quantity: newQuantity });
        }

        // Record Transaction
        const portfolioDoc = await db.collection('portfolios').doc(portfolioId).get();
        const portfolioName = portfolioDoc.exists ? portfolioDoc.data().name : 'Unknown';

        await db.collection('transactions').add({
            portfolioId,
            portfolioName,
            userId,
            symbol: symbol.toUpperCase(),
            type: 'SELL',
            quantity,
            price,
            date: new Date().toISOString()
        });

        return { success: true, newQuantity };
    }

    // Get User Transactions
    async getUserTransactions(userId) {
        const snapshot = await db.collection('transactions')
            .where('userId', '==', userId)
            // .orderBy('date', 'desc') // Requires index, sorting in memory instead
            .get();

        const transactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
}

module.exports = new PortfolioService();
