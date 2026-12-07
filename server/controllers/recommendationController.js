const recommendationService = require('../services/recommendationService');

// @desc    Get recommendations for trending stocks
// @route   GET /api/recommendations
// @access  Private
const getRecommendations = async (req, res) => {
    try {
        const recommendations = await recommendationService.getTrendingRecommendations();
        res.json(recommendations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get analysis for a specific stock
// @route   GET /api/recommendations/:symbol
// @access  Private
const getStockAnalysis = async (req, res) => {
    try {
        const { symbol } = req.params;
        const analysis = await recommendationService.analyzeStock(symbol);
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getRecommendations,
    getStockAnalysis
};
