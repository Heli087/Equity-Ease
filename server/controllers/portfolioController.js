const portfolioService = require('../services/portfolioService');

// @desc    Get user portfolios
// @route   GET /api/portfolio
// @access  Private
const getPortfolios = async (req, res) => {
    try {
        const portfolios = await portfolioService.getPortfolios(req.user.id);
        res.json(portfolios);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new portfolio
// @route   POST /api/portfolio
// @access  Private
const createPortfolio = async (req, res) => {
    try {
        const { name } = req.body;
        const portfolio = await portfolioService.createPortfolio(req.user.id, name);
        res.status(201).json(portfolio);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get portfolio details
// @route   GET /api/portfolio/:id
// @access  Private
const getPortfolioById = async (req, res) => {
    try {
        const portfolio = await portfolioService.getPortfolioDetails(req.params.id);
        res.json(portfolio);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

// @desc    Add stock (Buy)
// @route   POST /api/portfolio/:id/holdings
// @access  Private
const addStock = async (req, res) => {
    try {
        const { symbol, quantity, price } = req.body;
        const result = await portfolioService.addHolding(
            req.user.id,
            req.params.id,
            symbol,
            Number(quantity),
            Number(price)
        );
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove stock (Sell)
// @route   DELETE /api/portfolio/:id/holdings/:symbol
// @access  Private
const removeStock = async (req, res) => {
    try {
        // We usually pass quantity in body for partial sell, request mostly creates complications with DELETE body
        // So we might accept a POST to /sell or PUT. But for strict REST, DELETE usually means delete resource.
        // Let's assume body is allowed or use query params. 
        // Better: POST /api/portfolio/:id/transactions with type=SELL.
        // But adhering to the plan: PUT or specialized route.
        // Let's use specific route for simplicity: POST /api/portfolio/:id/sell

        // However, the routes helper below will map it. Let's use:
        // POST /api/portfolio/:id/holdings/sell

        const { quantity, price } = req.body;
        const { symbol } = req.params;

        const result = await portfolioService.removeHolding(
            req.user.id,
            req.params.id,
            symbol,
            Number(quantity),
            Number(price)
        );
        res.json(result);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTransactions = async (req, res) => {
    try {
        const transactions = await portfolioService.getUserTransactions(req.user.id);
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching transactions', error: error.message });
    }
};

module.exports = {
    getPortfolios,
    createPortfolio,
    getPortfolioById,
    addStock,
    removeStock,
    getTransactions
};
