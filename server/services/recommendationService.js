const marketDataService = require('./marketDataService');

class RecommendationService {
    // Generate recommendation for a specific stock
    async analyzeStock(symbol) {
        try {
            const stockData = await marketDataService.getStockPrice(symbol);
            const { price, change, percentChange } = stockData;

            // Simple Mock Logic for Demo:
            // If price drops > 2%, suggest BUY (Dip)
            // If price rises > 2%, suggest SELL (Profit)
            // Otherwise HOLD

            let type = 'HOLD';
            let score = 50; // 0-100 Risk Score (Higher = Riskier)
            let reasoning = 'Market is stable.';

            if (percentChange <= -2) {
                type = 'BUY';
                score = 30; // Low risk, buying the dip
                reasoning = 'Price has dropped significantly. Good entry point.';
            } else if (percentChange >= 2) {
                type = 'SELL';
                score = 70; // High price, take profit
                reasoning = 'Price has surged. Consider taking profits.';
            }

            return {
                symbol: symbol.toUpperCase(),
                currentPrice: price,
                recommendation: type,
                riskScore: score,
                reasoning,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            console.error(`Analysis failed for ${symbol}:`, error.message);
            return { symbol, error: 'Analysis failed' };
        }
    }

    // Get recommendations for a list of trending stocks
    async getTrendingRecommendations() {
        // In a real app, we'd scan the market or checking high volume stocks.
        // For this demo, we'll check a fixed list of popular tech stocks.
        const symbols = ['AAPL', 'TSLA', 'GOOGL', 'AMZN', 'MSFT', 'NVDA', 'NFLX', 'META'];

        const recommendations = [];
        for (const sym of symbols) {
            const result = await this.analyzeStock(sym);
            if (!result.error) {
                recommendations.push(result);
            }
        }
        return recommendations;
    }
}

module.exports = new RecommendationService();
