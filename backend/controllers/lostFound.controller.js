import LostAndFound from "../models/lostAndFound.model.js";
import User from "../models/user.model.js";
import uploadToCloudinary from "../helper/uploadToCloudinary.js";

export const reportItem = async (req, res) => {
  try {
    const { title, description, category, status, location } = req.body;
    const clerkId = req.auth.userId;

    const user = await User.findOne({ clerkId });
    if (!user) return res.status(404).json({ message: "User not found" });

    const mediaUploads = [];
    if (req.files?.images) {
      for (const img of req.files.images) {
        const result = await uploadToCloudinary(img.path, { folder: "lost-found" });
        mediaUploads.push({ url: result.secure_url, type: "image" });
      }
    }

    const newItem = new LostAndFound({
      user: user._id,
      title,
      description,
      category,
      status,
      location,
      media: mediaUploads,
    });

    await newItem.save();
    res.status(201).json({ success: true, item: newItem });
  } catch (error) {
    res.status(500).json({ message: "Error reporting item", error: error.message });
  }
};

export const getLostFoundItems = async (req, res) => {
  try {
    const items = await LostAndFound.find()
      .sort({ createdAt: -1 })
      .populate("user", "fullName profileImage clerkId")
      .lean();
    res.status(200).json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch items" });
  }
};

// MODIFIED: Delete Function with Admin Privileges
export const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    const clerkId = req.auth.userId;

    const user = await User.findOne({ clerkId });
    const item = await LostAndFound.findById(id);

    if (!item) return res.status(404).json({ message: "Item not found" });

    // ✅ Authorization check: Allow if Owner OR Admin
    const isOwner = item.user.toString() === user._id.toString();
    const isAdmin = user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this" });
    }

    await LostAndFound.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
};

// MODIFIED: Resolve Function with Admin Privileges
export const markAsResolved = async (req, res) => {
  try {
    const { id } = req.params;
    const clerkId = req.auth.userId;

    const user = await User.findOne({ clerkId });
    const item = await LostAndFound.findById(id);

    if (!item) return res.status(404).json({ message: "Item not found" });

    // ✅ Authorization check: Allow if Owner OR Admin
    const isOwner = item.user.toString() === user._id.toString();
    const isAdmin = user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized" });
    }

    item.isResolved = true;
    await item.save();
    res.status(200).json({ success: true, message: "Resolved" });
  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
};