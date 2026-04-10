import express from "express";
import { ClerkExpressWithAuth } from "@clerk/clerk-sdk-node"; // Import Clerk middleware
import { 
    handleClerkWebhook, 
    getCurrentUser, 
    getAllUsers, 
    toggleFollow 
} from "../controllers/user.controller.js";

const router = express.Router();

// 1. Webhook (Public)
router.post("/clerk", handleClerkWebhook);

// 2. Get All Users (Public or Private)
router.get("/all", getAllUsers);

// 3. Get Current User (PRIVATE - Needs Middleware)
// Use ClerkExpressWithAuth() to populate req.auth
router.get("/me", ClerkExpressWithAuth(), getCurrentUser); 

// 4. Follow (PRIVATE)
router.post("/follow/:userId", ClerkExpressWithAuth(), toggleFollow);

export default router;