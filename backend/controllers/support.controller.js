import Support from "../models/support.model.js";
import User from "../models/user.model.js"; // ✅ Must import User to link the IDs

export const createSupportTicket = async (req, res) => {
  try {
    const { subject, message, user: clerkId } = req.body; // ✅ Extract clerkId from body

    if (!subject || !message || !clerkId) {
      return res.status(400).json({ 
        success: false, 
        message: "Missing subject, message, or user identification." 
      });
    }

    // 1. Find the local MongoDB User using the Clerk ID
    const localUser = await User.findOne({ clerkId: clerkId });

    if (!localUser) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found in database. Please sync your account." 
      });
    }

    // 2. Create the ticket using the MongoDB _id
    const newTicket = new Support({
      subject,
      message,
      user: localUser._id, // ✅ Links the ticket to the actual User object
    });

    await newTicket.save();

    res.status(200).json({
      success: true,
      message: "Your support request has been sent successfully!",
    });
  } catch (error) {
    console.error("Support Controller Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error. Could not save ticket.",
      error: error.message,
    });
  }
};

export const getSupportTickets = async (req, res) => {
  try {
    // Fetches the name and image from the User collection
    const tickets = await Support.find()
      .populate('user', 'fullName profileImage email') 
      .sort({ createdAt: -1 });
    res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};