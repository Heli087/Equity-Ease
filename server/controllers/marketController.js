const marketDataService = require('../services/marketDataService');

// @desc    Get live stock price
// @route   GET /api/market/price/:symbol
// @access  Public
const getStockPrice = async (req, res) => {
    try {
        const { symbol } = req.params;
        const data = await marketDataService.getStockPrice(symbol);

        if (!data) {
            return res.status(404).json({ message: 'Stock not found or invalid symbol' });
        }

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stock price' });
    }
};

// @desc    Get historical data for charts
// @route   GET /api/market/history/:symbol
// @access  Public
const getStockHistory = async (req, res) => {
    try {
        const { symbol } = req.params;
        const { range } = req.query; // '1mo', '3mo', '1y', '3y'
        const data = await marketDataService.getHistory(symbol, range);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching stock history' });
    }
};

// @desc    Get Market Indices (NIFTY, SENSEX)
// @route   GET /api/market/indices
// @access  Private
const getIndices = async (req, res) => {
    try {
        const indices = ['^NSEI', '^BSESN', '^GSPC']; // Nifty 50, Sensex, S&P 500
        const promises = indices.map(symbol => marketDataService.getStockPrice(symbol));
        const results = await Promise.all(promises);

        // Map to friendly names
        const mappedResults = results.map(data => {
            let name = data.symbol;
            if (data.symbol === '^NSEI') name = 'NIFTY 50';
            if (data.symbol === '^BSESN') name = 'SENSEX';
            if (data.symbol === '^GSPC') name = 'S&P 500';
            return { ...data, name };
        });

        res.json(mappedResults);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getStockPrice,
    getStockHistory,
    getIndices
};
