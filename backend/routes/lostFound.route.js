import express from "express";
import { 
  reportItem, 
  getLostFoundItems, 
  markAsResolved, 
  deleteItem // 1. Added the deleteItem import
} from "../controllers/lostFound.controller.js";
import { ClerkExpressRequireAuth } from "@clerk/clerk-sdk-node";
import upload from "../middleware/multer.js";

const router = express.Router();

router.get("/", getLostFoundItems);

router.post(
  "/report", 
  ClerkExpressRequireAuth(), 
  upload.fields([{ name: "images" }]), 
  reportItem
);

router.patch(
  "/:id/resolve", 
  ClerkExpressRequireAuth(), 
  markAsResolved
);

// 2. Added the DELETE route
// This requires authentication to ensure the user is logged in
router.delete(
  "/:id", 
  ClerkExpressRequireAuth(), 
  deleteItem
);

export default router;