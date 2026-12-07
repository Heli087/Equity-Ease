require('dotenv').config();
console.log("Project ID:", process.env.FIREBASE_PROJECT_ID);
console.log("JWT:", process.env.JWT_SECRET);
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Load environment variables
//dotenv.config();

const app = express();

// Middleware
app.use(helmet()); // Set security HTTP headers
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(morgan('dev')); // Logger
app.use(express.json()); // Body parser for JSON
app.use(express.urlencoded({ extended: true })); // URL encoded data

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/portfolio', require('./routes/portfolioRoutes'));
app.use('/api/market', require('./routes/marketRoutes'));
app.use('/api', require('./routes/alertRoutes')); // mounts /api/watchlist and /api/alerts
app.use('/api/recommendations', require('./routes/recommendationRoutes'));

// Background Jobs
const cron = require('node-cron');
const alertService = require('./services/alertService');

// Check alerts every 5 minutes
cron.schedule('*/5 * * * *', () => {
    alertService.checkAlerts();
});

// Basic route for testing
app.get('/', (req, res) => {
    res.send('Stock Portfolio API is running...');
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
