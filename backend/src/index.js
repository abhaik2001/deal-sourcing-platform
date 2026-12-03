import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load variables from backend/.env into process.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware: allow requests from frontend & parse incoming JSON bodies
app.use(cors());
app.use(express.json());

// Health check route (lets us verify the server is alive)
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        service: "deal-sourcing-backend",
        timestamp: new Date().toISOString(),
    });
});

// Start listening for requests
app.listen(PORT, () => {
    console.log(`Backend server running at http://localhost:${PORT}`);
});