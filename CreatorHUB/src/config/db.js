const mongoose = require('mongoose');

async function connectToDatabase() {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/creatorhub';
    mongoose.set('strictQuery', true);

    await mongoose.connect(mongoUri, {
        autoIndex: true,
        serverSelectionTimeoutMS: 10000
    });

    console.log('MongoDB connected');
}

module.exports = { connectToDatabase };


