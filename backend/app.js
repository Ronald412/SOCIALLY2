import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

// Route Imports
import userRouter from "./routes/user.route.js";
import postRouter from "./routes/post.route.js";
import commentRouter from "./routes/comment.route.js";
import searchRoutes from "./routes/search.route.js";
import messageRoutes from "./routes/message.routes.js";
import { handleClerkWebhook } from "./controllers/user.controller.js";
import lostFoundRoutes from "./routes/lostFound.route.js"
import adminRoutes from "./routes/admin.route.js";
import supportRoutes from "./routes/support.route.js";

const app = express();

const allowedOrigins = process.env.NODE_ENV === "production"
  ? "https://socially-tif1.vercel.app"
  : "http://localhost:5173";

app.use(cors({ origin: allowedOrigins, credentials: true }));

// 🎯 CRITICAL: Webhook MUST be defined before express.json()
// We use express.raw to keep the body exactly as Clerk sent it
app.post(
  "/api/webhook/clerk",
  express.raw({ type: "application/json" }),
  handleClerkWebhook
);

// Regular middleware (only runs for non-webhook routes)
app.use(express.json());
app.use(cookieParser());

// App routes
app.use("/api/users", userRouter);
app.use("/api/posts", postRouter);
app.use("/api/comments", commentRouter);
app.use("/api/search", searchRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/lost-found", lostFoundRoutes)
app.use("/api/admin", adminRoutes);
app.use("/api/support", supportRoutes);

export default app;