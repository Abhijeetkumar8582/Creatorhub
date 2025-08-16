const admin = require('firebase-admin');

function initializeFirebase() {
    if (admin.apps.length) return admin;

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n');

    if (projectId && clientEmail && privateKey) {
        admin.initializeApp({
            credential: admin.credential.cert({ projectId, clientEmail, privateKey })
        });
    } else {
        // Will use ADC if available (e.g., GCP env). If not, verify will fail until vars are set.
        admin.initializeApp();
    }

    return admin;
}

module.exports = { admin: initializeFirebase() };


