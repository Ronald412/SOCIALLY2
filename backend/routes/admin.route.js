import express from "express";
import { ClerkExpressRequireAuth } from "@clerk/clerk-sdk-node"; 
import { 
  getAllStudents, 
  deleteStudentAccount,
  getStudentContent, // New controller function
  deletePostAsAdmin,
  generateUserReport // New controller function
} from "../controllers/admin.controller.js";
import User from "../models/user.model.js";

const router = express.Router();

// Middleware to verify if the requester is actually an admin
const verifyAdmin = async (req, res, next) => {
  try {
    const clerkId = req.auth.userId;
    const user = await User.findOne({ clerkId });

    if (user && user.role === "admin") {
      next();
    } else {
      // Prevents 403 Forbidden errors for authorized admins
      res.status(403).json({ message: "Forbidden: Admins only" });
    }
  } catch (error) {
    res.status(500).json({ message: "Internal server error during authorization" });
  }
};

// --- EXISTING ROUTES ---
router.get("/students", ClerkExpressRequireAuth(), verifyAdmin, getAllStudents);
router.delete("/student/:id", ClerkExpressRequireAuth(), verifyAdmin, deleteStudentAccount);
router.get("/report/:id", ClerkExpressRequireAuth(), verifyAdmin, generateUserReport);
// --- NEW CONTENT MANAGEMENT ROUTES ---
// 1. Fetch all posts belonging to a specific student ID
router.get("/student-posts/:id", ClerkExpressRequireAuth(), verifyAdmin, getStudentContent);

// 2. Delete a specific post (social or lost&found) by its ID
router.delete("/delete-post/:postId", ClerkExpressRequireAuth(), verifyAdmin, deletePostAsAdmin);

export default router;