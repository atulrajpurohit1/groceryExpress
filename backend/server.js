import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoute from "./routes/authRoute.js";
import productRoute from "./routes/productRoute.js";
import cartRoute from "./routes/cartRoute.js";
import orderRoute from "./routes/orderRoute.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

app.use(cors({
  origin: [
    "https://groceryexpress25.onrender.com",
    "http://localhost:5173",
    "https://groceryexpress-3.onrender.com"
  ],
  credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoute);
app.use("/api/products", productRoute);
app.use("/api/cart", cartRoute);
app.use("/api/orders", orderRoute);

// Static file serving for Frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// If running in production, serve the built frontend
// We assume the frontend folder is in the same parent directory as backend
const frontendDistPath = path.join(__dirname, "../frontend/dist");

app.use(express.static(frontendDistPath));

// Final catch-all for SPA support
app.use((req, res) => {
  // If it's an API route, send a 404
  if (req.url.startsWith("/api")) {
    return res.status(404).json({ message: "API route not found" });
  }

  // Otherwise, serve the frontend index.html
  res.sendFile(path.join(frontendDistPath, "index.html"), (err) => {
    if (err) {
      // If index.html doesn't exist, send a generic message
      res.status(200).send("API is running...");
    }
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
