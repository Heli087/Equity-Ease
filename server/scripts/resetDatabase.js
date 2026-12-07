const admin = require('firebase-admin');
const serviceAccount = require('../config/serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function resetDatabase() {
    console.log('Starting full database reset...');

    const collections = ['users', 'portfolios', 'holdings', 'transactions', 'watchlist', 'alerts', 'recommendations'];

    for (const collectionName of collections) {
        console.log(`Clearing collection: ${collectionName}...`);
        const snapshot = await db.collection(collectionName).get();
        if (snapshot.empty) {
            console.log(`  - ${collectionName} was already empty.`);
            continue;
        }

        const batch = db.batch();
        snapshot.docs.forEach((doc) => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        console.log(`  - Deleted ${snapshot.size} documents from ${collectionName}.`);
    }

    console.log('Database reset complete.');
}

resetDatabase().then(() => {
    process.exit(0);
}).catch((err) => {
    console.error('Error resetting database:', err);
    process.exit(1);
});
