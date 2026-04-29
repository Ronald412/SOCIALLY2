import { Webhook } from "svix";
import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import deleteFromCloudinary from "../helper/deleteFromCloudinary.js";
import { getIO } from "../config/socket.js"; 

/**
 * WEBHOOK HANDLER
 */
export const handleClerkWebhook = async (req, res) => {
  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
    if (!WEBHOOK_SECRET) {
      console.error("❌ CLERK_WEBHOOK_SECRET is missing in .env");
      return res.status(400).json({ message: "Webhook secret missing" });
    }

    const svix_id = req.headers["svix-id"];
    const svix_timestamp = req.headers["svix-timestamp"];
    const svix_signature = req.headers["svix-signature"];

    if (!svix_id || !svix_timestamp || !svix_signature) {
      return res.status(400).json({ message: "Missing svix headers" });
    }

    const payload = req.body.toString("utf8");
    const wh = new Webhook(WEBHOOK_SECRET);

    let evt;
    try {
      evt = wh.verify(payload, {
        "svix-id": svix_id,
        "svix-timestamp": svix_timestamp,
        "svix-signature": svix_signature,
      });
    } catch (err) {
      console.error("❌ Webhook verification failed:", err.message);
      return res.status(400).json({ message: "Invalid signature" });
    }

    const { type, data } = evt;

    if (type === "user.created") {
      const clerkId = data.id;
      const existingUser = await User.findOne({ clerkId });

      if (!existingUser) {
        const regNo = data.unsafe_metadata?.registrationNumber || null;
        const newUser = new User({
          clerkId,
          fullName: data.first_name ? `${data.first_name} ${data.last_name || ""}`.trim() : "Anonymous",
          email: data.email_addresses?.[0]?.email_address || "",
          profileImage: data.image_url || "",
          username: data.username || data.first_name?.toLowerCase() || `user_${Date.now()}`,
          registrationNumber: regNo,
          isVerifiedStudent: !!regNo,
        });
        await newUser.save();
      }
    }

    else if (type === "user.updated") {
      const updates = {
        fullName: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        email: data.email_addresses?.[0]?.email_address,
        profileImage: data.image_url,
        username: data.username,
        registrationNumber: data.unsafe_metadata?.registrationNumber,
        isVerifiedStudent: !!data.unsafe_metadata?.registrationNumber,
      };

      Object.keys(updates).forEach((key) => {
        if (updates[key] === undefined || updates[key] === null) delete updates[key];
      });

      await User.findOneAndUpdate({ clerkId: data.id }, { $set: updates });
    }

    else if (type === "user.deleted") {
      const clerkId = data.id;
      const user = await User.findOne({ clerkId });
      if (user) {
        if (user.coverImage) {
          try { await deleteFromCloudinary(user.coverImage); } catch (err) {}
        }
        await Promise.all([
          User.updateMany({ followers: user._id }, { $pull: { followers: user._id } }),
          User.updateMany({ following: user._id }, { $pull: { following: user._id } }),
          Post.updateMany({ likes: user._id }, { $pull: { likes: user._id } }),
          Post.updateMany({ savedBy: user._id }, { $pull: { savedBy: user._id } }),
        ]);
        const uploadedPosts = await Post.find({ uploadedBy: user._id });
        for (const post of uploadedPosts) {
          for (const media of post.media) {
            try { await deleteFromCloudinary(media.url); } catch (err) {}
          }
          await Post.deleteOne({ _id: post._id });
        }
        await User.deleteOne({ clerkId });
      }
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

/**
 * GET CURRENT USER
 */
export const getCurrentUser = async (req, res) => {
  try {
    const clerkId = req.auth.userId;
    const user = await User.findOne({ clerkId })
      .select("clerkId fullName profileImage email followers following likedPosts savedPosts uploadedPosts registrationNumber isVerifiedStudent currentStudyStatus currentActivity")
      .populate({ path: "followers following", select: "clerkId fullName profileImage" })
      .populate({ path: "likedPosts savedPosts uploadedPosts", select: "caption media createdAt" })
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

/**
 * UPDATE STUDY STATUS (Heatmap Feature - MODIFIED)
 */
export const updateStudyStatus = async (req, res) => {
  try {
    const clerkId = req.auth.userId;
    // EXTRACT: both status (place) and activity (action) from body
    const { status, activity } = req.body; 

    const user = await User.findOneAndUpdate(
      { clerkId },
      { 
        $set: { 
          currentStudyStatus: status,
          currentActivity: activity // Ensure this field exists in your User Schema
        } 
      },
      { new: true }
    );

    // Broadcast the update via Socket.io for the Real-time Heatmap
    const io = getIO();
    io.emit("study_status_updated", {
      userId: user._id,
      username: user.username,
      status: user.currentStudyStatus,   // The "Where"
      activity: user.currentActivity,    // The "What"
      role: user.role // Include role to allow filtering on frontend
    });

    res.status(200).json({ 
      success: true, 
      status: user.currentStudyStatus,
      activity: user.currentActivity 
    });
  } catch (error) {
    console.error("Study status update error:", error);
    res.status(500).json({ message: "Failed to update study status" });
  }
};

/**
 * GET ALL USERS
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } })
      .select("fullName profileImage registrationNumber isVerifiedStudent currentStudyStatus currentActivity")
      .sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

/**
 * TOGGLE FOLLOW
 */
export const toggleFollow = async (req, res) => {
  try {
    const { userId } = req.params;
    const clerkId = req.auth.userId;

    const currentUser = await User.findOne({ clerkId });
    if (!currentUser) return res.status(404).json({ message: "User not found" });
    if (currentUser._id.toString() === userId) return res.status(400).json({ message: "You cannot follow yourself." });

    const targetUser = await User.findById(userId);
    if (!targetUser) return res.status(404).json({ message: "Target user not found" });

    let isFollowing = currentUser.following.includes(userId);

    if (isFollowing) {
      await Promise.all([
        User.findByIdAndUpdate(currentUser._id, { $pull: { following: userId } }),
        User.findByIdAndUpdate(userId, { $pull: { followers: currentUser._id } }),
      ]);
      isFollowing = false;
    } else {
      await Promise.all([
        User.findByIdAndUpdate(currentUser._id, { $addToSet: { following: userId } }),
        User.findByIdAndUpdate(userId, { $addToSet: { followers: currentUser._id } }),
      ]);
      isFollowing = true;
    }

    const updatedUser = await User.findById(userId)
      .select("fullName profileImage followers following")
      .populate("followers", "fullName profileImage")
      .populate("following", "fullName profileImage");

    return res.status(200).json({
      success: true,
      isFollowing,
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to toggle follow." });
  }
};