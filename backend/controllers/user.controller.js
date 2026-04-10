import { Webhook } from "svix";
import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import deleteFromCloudinary from "../helper/deleteFromCloudinary.js";

/**
 * WEBHOOK HANDLER
 * Process Clerk events (user.created, user.updated, user.deleted)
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
    console.log(`✅ Webhook verified: ${type}`);

    // --- CASE: USER CREATED ---
    if (type === "user.created") {
      const clerkId = data.id;
      const existingUser = await User.findOne({ clerkId });

      if (!existingUser) {
        const newUser = new User({
          clerkId,
          fullName: data.first_name
            ? `${data.first_name} ${data.last_name || ""}`.trim()
            : "Anonymous",
          email: data.email_addresses?.[0]?.email_address || "",
          profileImage: data.image_url || "",
          username: data.username || data.first_name?.toLowerCase() || `user_${Date.now()}`,
        });
        await newUser.save();
        console.log(`👤 User ${clerkId} saved to MongoDB`);
      }
    }

    // --- CASE: USER UPDATED ---
    else if (type === "user.updated") {
      const updates = {
        fullName: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        email: data.email_addresses?.[0]?.email_address,
        profileImage: data.image_url,
        username: data.username, 
      };

      // CLEANUP: Strip nulls and undefined to avoid Duplicate Key Error
      Object.keys(updates).forEach((key) => {
        if (updates[key] === undefined || updates[key] === null) {
          delete updates[key];
        }
      });

      await User.findOneAndUpdate({ clerkId: data.id }, { $set: updates }, { new: true });
      console.log(`🔄 User ${data.id} updated`);
    }

    // --- CASE: USER DELETED ---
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
        console.log(`🗑️ User ${clerkId} deleted`);
      }
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error("Internal Webhook Error:", error);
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
      .select("clerkId fullName profileImage email followers following likedPosts savedPosts uploadedPosts")
      .populate({
        path: "followers following",
        select: "clerkId fullName profileImage",
      })
      .populate({
        path: "likedPosts savedPosts uploadedPosts",
        select: "caption media createdAt",
      })
      .lean();

    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    console.error("Error fetching current user:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

/**
 * GET ALL USERS
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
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

    if (currentUser._id.toString() === userId) {
      return res.status(400).json({ success: false, message: "You cannot follow yourself." });
    }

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
      message: isFollowing ? "Unfollowed successfully." : "Followed successfully.",
      isFollowing,
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to toggle follow." });
  }
};