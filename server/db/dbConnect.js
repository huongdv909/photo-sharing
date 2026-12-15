const mongoose = require("mongoose");
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const DEFAULT_DATABASE_URL = "mongodb://127.0.0.1:27017/photoSharing";

async function dbConnect() {
  const databaseUrl = process.env.DB_URL || DEFAULT_DATABASE_URL;
  await mongoose.connect(databaseUrl, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
}

module.exports = dbConnect;
