const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Debug helper: log all environment variable keys to see what is present
    const envKeys = Object.keys(process.env);
    console.log('All Environment Keys found on server:', envKeys);

    // Connect with a 2-second timeout to fall back quickly if local MongoDB is stopped
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    process.env.MOCK_DB_MODE = 'false';
  } catch (error) {
    console.warn('------------------------------------------------------------------');
    console.warn(`MongoDB Connection Failed: ${error.message}`);
    console.warn('FALLBACK RUNNING: Starting server in Mock JSON Database Mode!');
    console.warn('All profiles and workout logs will save to: backend/mock_db.json');
    console.warn('------------------------------------------------------------------');
    process.env.MOCK_DB_MODE = 'true';
  }
};

module.exports = connectDB;

