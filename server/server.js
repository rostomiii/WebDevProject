import "dotenv/config";
import express from "express";
import connectDB from "./config/db.js";
import userRoutes from "./routes/user.routes.js";
import authRoutes from "./routes/auth.routes.js";
import songRoutes from "./routes/songRoutes.js";
import playlistRoutes from "./routes/playlistRoutes.js";
import cors from "cors";


const app = express();

// Allowed frontend origins
const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

// Enable CORS for the React frontend
app.use(cors({
  origin: allowedOrigins
}));

// Parse incoming JSON requests
app.use(express.json());


app.get("/", (_req, res) => res.send("Daytime Radio backend is running!"));
app.use(userRoutes);
app.use(authRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/songs", songRoutes);


app.use((err, _req, res, _next) => {
  if (err.name === "UnauthorizedError") {
    return res.status(401).json({ message: "Valid Bearer token required" });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

const PORT = Number(process.env.PORT) || 3000;
try {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
} catch (err) {
  console.error("Server startup failed:", err.message);
  process.exit(1);
}
