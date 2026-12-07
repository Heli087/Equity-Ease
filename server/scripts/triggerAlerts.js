const dotenv = require('dotenv');
// Adjust path to point to server root .env
dotenv.config({ path: __dirname + '/../.env' });

const db = require('../config/db');
const alertService = require('../services/alertService');
const redis = require('../config/redis');

async function trigger() {
    console.log('--- Manually Triggering Alert Check ---');
    await alertService.checkAlerts();
    console.log('--- Done ---');

    // Close connections
    // Note: This script might hang if redis/firebase connections stay open, so we force exit.
    setTimeout(() => {
        console.log('Exiting...');
        process.exit(0);
    }, 2000);
}

trigger();
