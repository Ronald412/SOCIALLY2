import express from "express";
import { createSupportTicket, getSupportTickets } from "../controllers/support.controller.js";


const router = express.Router();

// This responds to POST http://localhost:5004/api/support
router.post("/", createSupportTicket);

router.get("/", getSupportTickets);
export default router;