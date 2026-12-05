
import mongoose from "mongoose";

const connectDB = async () => {
  const configuredUri = process.env.MONGODB_URI?.trim();
  const isProduction = process.env.NODE_ENV === "production";

  if (!configuredUri && isProduction) {
    throw new Error(
      "MONGODB_URI is required in production. Configure it in the deployment environment."
    );
  }

  const uri = configuredUri || "mongodb://127.0.0.1:27017/webscraper";

  await mongoose.connect(uri, { dbName: "webscraper" });

  console.log("MongoDB connected successfully!");
  console.log(`Database: ${mongoose.connection.name}`);
};

export default connectDB;
