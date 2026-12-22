import mongoose from "mongoose";

export async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/scholarpilot";
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
  return mongoose.connection;
}
