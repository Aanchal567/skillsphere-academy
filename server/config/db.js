const mongoose = require('mongoose');

let cachedConn = null;
let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return cachedConn || mongoose.connection;
  }

  if (mongoose.connection.readyState !== 2) {
    cachedPromise = null;
    cachedConn = null;
  }

  if (!cachedPromise) {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI is not set. Copy .env.example to .env and fill it in.');
    }
    mongoose.set('strictQuery', true);
    cachedPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 8000 })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        cachedConn = conn;
        return conn;
      })
      .catch((err) => {
        cachedPromise = null;
        cachedConn = null;
        throw err;
      });
  }

  return cachedPromise;
};

module.exports = connectDB;
