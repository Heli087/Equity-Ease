const admin = require('firebase-admin');
const serviceAccount = require('../config/serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function clearWatchlist() {
    console.log('Clearing watchlist...');
    const snapshot = await db.collection('watchlist').get();

    if (snapshot.empty) {
        console.log('Watchlist is already empty.');
        return;
    }

    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
    });

    await batch.commit();
    console.log(`Deleted ${snapshot.size} watchlist documents.`);
}

clearWatchlist().then(() => {
    console.log('Done.');
    process.exit(0);
}).catch((err) => {
    console.error('Error clearing watchlist:', err);
    process.exit(1);
});
