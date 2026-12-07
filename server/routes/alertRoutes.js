const express = require('express');
const router = express.Router();
const {
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    getAlerts,
    createAlert,
    deleteAlert
} = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

// Watchlist Routes
router.route('/watchlist')
    .get(protect, getWatchlist)
    .post(protect, addToWatchlist);

router.delete('/watchlist/:symbol', protect, removeFromWatchlist);

// Alert Routes
router.route('/alerts')
    .get(protect, getAlerts)
    .post(protect, createAlert);

router.delete('/alerts/:id', protect, deleteAlert);

module.exports = router;
