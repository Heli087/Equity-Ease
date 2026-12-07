const express = require('express');
const router = express.Router();
const {
    getPortfolios,
    createPortfolio,
    getPortfolioById,
    addStock,
    removeStock,
    getTransactions
} = require('../controllers/portfolioController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getPortfolios)
    .post(protect, createPortfolio);

router.get('/transactions', protect, getTransactions);

router.route('/:id')
    .get(protect, getPortfolioById);

router.post('/:id/holdings', protect, addStock);
router.post('/:id/holdings/:symbol/sell', protect, removeStock);

module.exports = router;
