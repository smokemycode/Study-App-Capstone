// Starts the API server and connects to the MongoDB database
import 'dotenv/config';
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Let React app access the backend API
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Test route to check if the server is running
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Connect to MongoDB database
await connectDB();
app.listen(PORT, () => console.log(`🚀 API is running on http://localhost:${PORT}`));