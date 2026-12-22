
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import userRoutes from "./routes/userRoutes.js";
// Story routes
import  storyRoutes from "./routes/storyRoutes.js"

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
// Uploaded images ko browser mein accessible banana
app.use("/uploads", express.static("uploads"));

// MongoDB connection
connectDB();

// Main route
app.get("/", (req, res) => {
  res.send("Instagram Backend is Running!");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
// Story API routes
app.use("/api/stories", storyRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
