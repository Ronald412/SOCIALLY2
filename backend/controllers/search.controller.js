import User from "../models/user.model.js";
import Post from "../models/post.model.js";

export const search = async (req, res) => {
  try {
    const { query } = req.query;
    let users = [];
    let posts = [];

    if (query && query.trim() !== "") {
      // 1. Search for users (Case-insensitive partial match)
      users = await User.find({
        $and: [
          {
            $or: [
              { fullName: { $regex: query, $options: "i" } },
              { email: { $regex: query, $options: "i" } },
            ],
          },
          { role: { $ne: "admin" } },
        ],
      })
        .select("fullName profileImage followers registrationNumber isVerifiedStudent")
        .limit(10);

      // 2. Search for posts by caption or tags
      const rawPosts = await Post.find({
        $or: [
          { caption: { $regex: query, $options: "i" } },
          { tags: { $regex: query, $options: "i" } },
        ],
      })
        .populate("user", "fullName profileImage registrationNumber isVerifiedStudent")
        .limit(10)
        .sort({ createdAt: -1 });

      // 3. Apply Privacy Masking for Anonymous Posts
      posts = rawPosts.map(post => {
        const postObj = post.toObject();
        if (postObj.isAnonymous) {
          postObj.user = {
            fullName: "Anonymous Student",
            profileImage: "/default-anon-avatar.png", // Ensure this asset exists on your frontend
            _id: "hidden",
            isVerifiedStudent: postObj.user?.isVerifiedStudent || false
          };
        }
        return postObj;
      });
    }

    // --- FALLBACK LOGIC: If no matches found, show trending content ---
    if ((!users || users.length === 0) && (!posts || posts.length === 0)) {
      const rawFallbackPosts = await Post.find()
        .populate("user", "fullName profileImage registrationNumber isVerifiedStudent")
        .sort({ createdAt: -1 })
        .limit(5);

      // Apply masking to fallback posts as well
      const fallbackPosts = rawFallbackPosts.map(post => {
        const postObj = post.toObject();
        if (postObj.isAnonymous) {
          postObj.user = {
            fullName: "Anonymous Student",
            profileImage: "/default-anon-avatar.png",
            _id: "hidden"
          };
        }
        return postObj;
      });

      const topUsers = await User.find({ role: { $ne: "admin" } })
        .sort({ followers: -1 })
        .limit(5)
        .select("fullName profileImage followers registrationNumber isVerifiedStudent");

      return res.status(200).json({
        message: "No direct match found — showing newest and top creators.",
        fallback: true,
        users: topUsers,
        posts: fallbackPosts,
      });
    }

    res.status(200).json({
      message: "Results found",
      fallback: false,
      users,
      posts,
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};