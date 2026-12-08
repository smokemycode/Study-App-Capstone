// Starts the API server and connects to the MongoDB database
import 'dotenv/config';
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import moduleRoutes from "./routes/moduleRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Let React app access the backend API
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '1mb' })); // Parse JSON request body

// Test route to check if the server is running
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api', notFound);
app.use(errorHandler);

// Connect to MongoDB database
await connectDB();
app.listen(PORT, () => console.log(`🚀 API is running on http://localhost:${PORT}`));