// config/mongo.js
const mongoose = require("mongoose");

const MONGO_URI = "mongodb://127.0.0.1:27017/expense_tracker";

const connectMongo = async () => {
  try {
    await mongoose.connect(MONGO_URI); // ⬅️ No deprecated options
    console.log("📦 MongoDB connected for logging");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
  }
};

// Health Check
const checkMongoConnection = () => {
  const state = mongoose.connection.readyState;
  return state === 1; // 1 = connected
};

module.exports = { connectMongo, checkMongoConnection };
