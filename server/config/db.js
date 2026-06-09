import mongoose from "mongoose";

export const isDbConnected = () => mongoose.connection.readyState === 1;

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    console.log("URI:", uri);

    if (!uri) {
      throw new Error("MONGODB_URI is not defined");
    }

    await mongoose.connect(uri);

    console.log("MongoDB Atlas connected");
    return true;
  } catch (error) {
    console.error("Database connection failed:", error.message);
    return false;
  }
};

export default connectDB;
