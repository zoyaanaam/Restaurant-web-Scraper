
import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Configure your database connection in environment variables."
    );
  }

  await mongoose.connect(uri, {
    dbName: "webscraper",
    serverSelectionTimeoutMS: 15000,
  });

  console.log("MongoDB connected successfully!");
  console.log(`Database: ${mongoose.connection.name}`);
};

export default connectDB;
