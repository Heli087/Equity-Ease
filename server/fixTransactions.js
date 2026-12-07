const admin = require('firebase-admin');
const serviceAccount = require('./config/serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function cleanTransactions() {
    console.log('Cleaning bad transactions...');
    const snapshot = await db.collection('transactions').get();

    let deleted = 0;
    const batch = db.batch();

    snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (!data.portfolioId || data.portfolioId === 'undefined') {
            batch.delete(doc.ref);
            deleted++;
        }
    });

    if (deleted > 0) {
        await batch.commit();
        console.log(`Deleted ${deleted} transactions with missing portfolioId.`);
    } else {
        console.log('No bad transactions found.');
    }
}

cleanTransactions().then(() => process.exit());
