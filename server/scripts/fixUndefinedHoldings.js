const admin = require('firebase-admin');
const serviceAccount = require('../config/serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function fixUndefinedHoldings() {
    console.log('Scanning for holdings with undefined portfolioId...');

    // Check for string "undefined"
    const snapshotString = await db.collection('holdings').where('portfolioId', '==', 'undefined').get();

    // Check for actual null/undefined (though Firestore usually doesn't store undefined, it stores null)
    const snapshotNull = await db.collection('holdings').where('portfolioId', '==', null).get();

    let count = 0;
    const batch = db.batch();

    snapshotString.docs.forEach((doc) => {
        console.log(`Deleting holding ${doc.id} (Symbol: ${doc.data().symbol}) with portfolioId="undefined"`);
        batch.delete(doc.ref);
        count++;
    });

    snapshotNull.docs.forEach((doc) => {
        console.log(`Deleting holding ${doc.id} (Symbol: ${doc.data().symbol}) with portfolioId=null`);
        batch.delete(doc.ref);
        count++;
    });

    if (count > 0) {
        await batch.commit();
        console.log(`Successfully deleted ${count} invalid holdings.`);
    } else {
        console.log('No invalid holdings found.');
    }
}

fixUndefinedHoldings().then(() => {
    process.exit(0);
}).catch((err) => {
    console.error('Error fixing holdings:', err);
    process.exit(1);
});
