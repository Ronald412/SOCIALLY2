import express from "express";
import { ClerkExpressWithAuth } from "@clerk/clerk-sdk-node"; // Import Clerk middleware
import { 
    handleClerkWebhook, 
    getCurrentUser, 
    getAllUsers, 
    toggleFollow,
    updateStudyStatus // NEW: Added the study status controller
} from "../controllers/user.controller.js";

const router = express.Router();

// 1. Webhook (Public) - Clerk sends events here
router.post("/clerk", handleClerkWebhook);

// 2. Get All Users (Public or Private)
router.get("/all", getAllUsers);

// 3. Get Current User (PRIVATE - Needs Middleware)
// Use ClerkExpressWithAuth() to populate req.auth
router.get("/me", ClerkExpressWithAuth(), getCurrentUser); 

// 4. Follow (PRIVATE)
router.post("/follow/:userId", ClerkExpressWithAuth(), toggleFollow);

/**
 * 5. Update Study Status (PRIVATE)
 * NEW: This route allows students to update their campus location for the heatmap.
 * It is protected by ClerkExpressWithAuth() to ensure we know which user is updating.
 */
router.post("/study-status", ClerkExpressWithAuth(), updateStudyStatus);

export default router;