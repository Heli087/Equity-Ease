const express = require('express');
const router = express.Router();
const { getStockPrice, getStockHistory, getIndices } = require('../controllers/marketController');

router.get('/indices', getIndices);
router.get('/price/:symbol', getStockPrice);
router.get('/history/:symbol', getStockHistory);

module.exports = router;
