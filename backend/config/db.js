const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Debug helper: log keys starting with 'MONGO' to see what Render actually sees
    const mongoEnvKeys = Object.keys(process.env).filter(key => 
      key.toUpperCase().includes('MONGO')
    );
    console.log('Environment keys related to Mongo found on server:', mongoEnvKeys);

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

