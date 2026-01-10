const mongoose = require("mongoose");
const initData = require("./data.js");
const Requirement = require("../models/requirements.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/school";

async function main() {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to MongoDB");

    await initDB();

    await mongoose.connection.close();
    console.log("MongoDB connection closed");
  } catch (err) {
    console.error("Error:", err);
  }
}

async function initDB() {
  await Requirement.deleteMany({});
  initData.data=initData.data.map((obj)=> ({
    ...obj, 
    owner : '694bb16116b5e1b430787f41',
  }));
  await Requirement.insertMany(initData.data);
  console.log("Database initialized successfully");
};

main();

