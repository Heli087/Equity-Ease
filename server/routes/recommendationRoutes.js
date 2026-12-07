const express = require('express');
const router = express.Router();
const { getRecommendations, getStockAnalysis } = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');

// Specific routes must come before parameterized routes (:symbol)
router.get('/trending', protect, getRecommendations);
router.get('/:symbol', protect, getStockAnalysis);

module.exports = router;
