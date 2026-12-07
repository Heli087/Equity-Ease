const dotenv = require('dotenv');
// Adjust path to point to server root .env
dotenv.config({ path: __dirname + '/../.env' });

const marketingService = require('../services/marketDataService');
const redis = require('../config/redis');

async function runTests() {
    console.log('--- Starting Market Data Verification ---\n');

    // Test 1: Valid Popular Stock (Should succeed via Yahoo/AV or Mock fallback)
    console.log('Test 1: Fetching "AAPL" (Valid, Popular)...');
    try {
        const aapl = await marketingService.getStockPrice('AAPL');
        if (aapl) {
            console.log('✅ Success: Found AAPL at $' + aapl.price);
            console.log('   Source inference: ' + (aapl.price % 1 !== 0 ? 'Live API (likely)' : 'Mock (if integer)'));
        } else {
            console.log('❌ Failed: Returned null for AAPL');
        }
    } catch (err) {
        console.log('❌ Error:', err.message);
    }

    console.log('\n------------------------------------------------\n');

    // Test 2: Valid Less Popular Stock (Should succeed via Yahoo/AV, FAIL if APIs down - NOT in mock list)
    console.log('Test 2: Fetching "IBM" (Valid, Not in Mock List)...');
    try {
        const ibm = await marketingService.getStockPrice('IBM');
        if (ibm) {
            console.log('✅ Success: Found IBM at $' + ibm.price);
        } else {
            console.log('⚠️  Note: Returned null for IBM. (Expected if internet/APIs are down, as it is not in mock list)');
        }
    } catch (err) {
        console.log('❌ Error:', err.message);
    }

    console.log('\n------------------------------------------------\n');

    // Test 3: Invalid Stock (Should FAIL)
    console.log('Test 3: Fetching "XYZ_INVALID_123" (Invalid)...');
    try {
        const invalid = await marketingService.getStockPrice('XYZ_INVALID_123');
        if (invalid) {
            console.log('❌ Fail: Found data for invalid stock! This is a bug.');
            console.log(invalid);
        } else {
            console.log('✅ Success: Correctly returned null for invalid stock.');
        }
    } catch (err) {
        console.log('✅ Success: Correctly threw error for invalid stock:', err.message);
    }

    console.log('\n--- Verification Complete ---');

    // Close Redis connection to exit script
    if (redis.isOpen) {
        await redis.disconnect();
    } else {
        process.exit(0);
    }
}

runTests();
