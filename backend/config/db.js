// Connects to MongoDB database using MONGO_URI from .env file
import mongoose from "mongoose";

export async function connectDB() {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`🌎 MongoDB connected: ${conn.connection.host}`);
}