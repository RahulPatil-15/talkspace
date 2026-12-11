import "dotenv/config";
import http from "http";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import { initSocket } from "./socket/index.js";
import authRoutes from "./routes/auth.routes.js";
import messageRoutes from "./routes/message.routes.js";

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in server/.env");

const app = express();
const server = http.createServer(app);
// Set CLIENT_URL in production to allow only your website.
const origin = process.env.CLIENT_URL || "*";

initSocket(server, origin);

// cors runs first, so error replies (such as "image too large") are readable by the browser
app.use(cors({ origin }));
app.use(express.json({ limit: "8mb" }));

app.get("/api/status", (req, res) => res.send("server is live"));
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

app.use((error, req, res, next) => {
  console.error(error);
  const tooLarge = error.type === "entity.too.large";
  res.status(error.status || 500).json({
    success: false,
    message: tooLarge ? "Image is too large (max 5 MB)" : "Something went wrong",
  });
});

await connectDB();

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log("Server is running on port " + PORT));
