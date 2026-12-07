const alertService = require('../services/alertService');

// --- Watchlist ---

// @desc    Get watchlist
// @route   GET /api/watchlist
// @access  Private
const getWatchlist = async (req, res) => {
    try {
        const list = await alertService.getWatchlist(req.user.id);
        res.json(list);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add to watchlist
// @route   POST /api/watchlist
// @access  Private
const addToWatchlist = async (req, res) => {
    try {
        const { symbol } = req.body;
        const result = await alertService.addToWatchlist(req.user.id, symbol);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove from watchlist
// @route   DELETE /api/watchlist/:symbol
// @access  Private
const removeFromWatchlist = async (req, res) => {
    try {
        const { symbol } = req.params;
        const result = await alertService.removeFromWatchlist(req.user.id, symbol);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Alerts ---

// @desc    Get alerts
// @route   GET /api/alerts
// @access  Private
const getAlerts = async (req, res) => {
    try {
        const alerts = await alertService.getAlerts(req.user.id);
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create alert
// @route   POST /api/alerts
// @access  Private
const createAlert = async (req, res) => {
    try {
        const { symbol, targetPrice, condition } = req.body;
        const result = await alertService.createAlert(req.user.id, symbol, targetPrice, condition);
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete alert
// @route   DELETE /api/alerts/:id
// @access  Private
const deleteAlert = async (req, res) => {
    try {
        const result = await alertService.deleteAlert(req.params.id, req.user.id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    getAlerts,
    createAlert,
    deleteAlert
};
