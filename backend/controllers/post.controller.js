import Post from "../models/post.model.js";
import Comment from "../models/comment.model.js";
import User from "../models/user.model.js";
import uploadToCloudinary from "../helper/uploadToCloudinary.js";
import deleteFromCloudinary from "../helper/deleteFromCloudinary.js";

export const createPost = async (req, res) => {
  try {
    // 🧩 Added isAnonymous to destructuring
    const { caption, tags, isAnonymous } = req.body;
    const clerkId = req.auth.userId;

    if (!req.files || (!req.files.images && !req.files.videos)) {
      return res.status(400).json({
        success: false,
        message: "At least one image or video file is required.",
      });
    }

    const user = await User.findOne({ clerkId });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const mediaUploads = [];
    if (req.files.images) {
      for (const img of req.files.images) {
        const result = await uploadToCloudinary(img.path, {
          folder: "posts/images",
          resource_type: "image",
        });
        mediaUploads.push({ url: result.secure_url, type: "image" });
      }
    }

    if (req.files.videos) {
      for (const vid of req.files.videos) {
        const result = await uploadToCloudinary(vid.path, {
          folder: "posts/videos",
          resource_type: "video",
        });
        mediaUploads.push({ url: result.secure_url, type: "video" });
      }
    }

    let parsedTags = [];
    if (typeof tags === "string") {
      parsedTags = tags.split(",").map((tag) => tag.trim()).filter((tag) => tag.length > 0);
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }

    // 🆕 Create new post with anonymity flag
    const newPost = new Post({
      user: user._id,
      media: mediaUploads,
      caption: caption?.trim() || "",
      tags: parsedTags,
      // Convert "true" string from FormData to actual Boolean
      isAnonymous: String(isAnonymous) === "true", 
    });

    await newPost.save();

    await User.findByIdAndUpdate(user._id, {
      $push: { uploadedPosts: newPost._id },
    });

    res.status(201).json({
      success: true,
      message: "Post created successfully.",
      post: newPost,
    });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ success: false, message: "Failed to create post.", error: error.message });
  }
};

export const getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: "user",
        select: "fullName profileImage", 
      })
      .populate({
        path: "comments",
        select: "text user createdAt",
        populate: { path: "user", select: "fullName profileImage" },
      })
      .select("media caption tags likes commentsCount views isAnonymous createdAt user") 
      .lean();

    // 🛡️ Redact user info if post is anonymous
    const sanitizedPosts = posts.map(post => {
      if (post.isAnonymous) {
        return { ...post, user: null };
      }
      return post;
    });

    const total = await Post.countDocuments();

    res.status(200).json({
      success: true,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      posts: sanitizedPosts,
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ success: false, message: "Failed to fetch posts" });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { postId } = req.params;

    let post = await Post.findById(postId)
      .populate({
        path: "user",
        select: "fullName clerkId profileImage",
      })
      .populate({
        path: "comments",
        select: "text user createdAt",
        populate: { path: "user", select: "fullName profileImage" },
      })
      .select("media caption tags likes isAnonymous createdAt user")
      .lean();

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    // 🛡️ Redact user info if post is anonymous
    if (post.isAnonymous) {
      post.user = null;
    }

    res.status(200).json({ success: true, post });
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ success: false, message: "Failed to fetch post" });
  }
};

export const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ message: "User ID is required" });

    const user = await User.findById(userId).select("fullName profileImage followers following role").lean();
    if (!user) return res.status(404).json({ message: "User not found" });

    const posts = await Post.find({ user: userId })
      .populate("user", "fullName profileImage role")
      .select("media caption tags likes isAnonymous createdAt user")
      .sort({ createdAt: -1 })
      .lean();

    // 🛡️ Even in profile view, we should respect anonymity if viewed by others
    // (Though usually getUserPosts is for the owner, this ensures safety)
    const sanitizedPosts = posts.map(post => {
      if (post.isAnonymous) {
        return { ...post, user: null };
      }
      return post;
    });

    const userWithCounts = {
      ...user,
      followersCount: user.followers.length,
      followingCount: user.following.length,
    };

    res.status(200).json({ user: userWithCounts, posts: sanitizedPosts });
  } catch (error) {
    console.error("Error fetching user and posts:", error);
    res.status(500).json({ message: "Failed to fetch user and posts" });
  }
};

export const togglePostLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const clerkId = req.auth.userId;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found." });

    const user = await User.findOne({ clerkId });
    if (!user) return res.status(404).json({ message: "User not found." });

    const alreadyLiked = post.likes.some((id) => id.toString() === user._id.toString());

    if (alreadyLiked) {
      post.likes.pull(user._id);
      user.likedPosts.pull(post._id);
    } else {
      post.likes.addToSet(user._id);
      user.likedPosts.addToSet(post._id);
    }

    post.likesCount = post.likes.length;
    await post.save();
    await user.save();

    res.status(200).json({ success: true, liked: !alreadyLiked, totalLikes: post.likesCount });
  } catch (error) {
    res.status(500).json({ message: "Failed to like/unlike post." });
  }
};

export const togglePostSave = async (req, res) => {
  try {
    const { postId } = req.params;
    const clerkId = req.auth.userId;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });

    const user = await User.findOne({ clerkId });
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    const isSaved = user.savedPosts.includes(postId);
    if (isSaved) {
      user.savedPosts = user.savedPosts.filter((id) => id.toString() !== postId.toString());
    } else {
      user.savedPosts.push(postId);
    }

    await user.save();
    return res.status(200).json({ success: true, saved: !isSaved });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to toggle save." });
  }
};

export const incrementPostViewCount = async (req, res) => {
  try {
    const { postId } = req.params;
    const clerkId = req.auth.userId;

    const user = await User.findOne({ clerkId });
    const post = await Post.findById(postId);
    if (!post || !user) return res.status(404).json({ message: "Not found." });

    const hasViewed = post.viewedBy.some((id) => id.toString() === user._id.toString());
    if (hasViewed) return res.status(200).json({ success: false, views: post.views });

    post.views += 1;
    post.viewedBy.push(user._id);
    await post.save();

    return res.status(200).json({ success: true, views: post.views });
  } catch (error) {
    res.status(500).json({ message: "Failed view increment." });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const clerkId = req.auth.userId;
    const { caption, tags, isAnonymous } = req.body; // 🛡️ Added isAnonymous

    const user = await User.findOne({ clerkId });
    const post = await Post.findById(id);
    if (!post || !user) return res.status(404).json({ message: "Not found." });

    if (post.user.toString() !== user._id.toString()) {
      return res.status(403).json({ message: "Not authorized." });
    }

    if (req.files?.images?.length > 0 || req.files?.videos?.length > 0) {
      for (const item of post.media) await deleteFromCloudinary(item.url, item.type);
      const newMedia = [];
      if (req.files.images) {
        for (const file of req.files.images) {
          const res = await uploadToCloudinary(file.path, { folder: "posts/images" });
          newMedia.push({ url: res.secure_url, type: "image" });
        }
      }
      post.media = newMedia;
    }

    if (caption) post.caption = caption;
    if (tags) post.tags = Array.isArray(tags) ? tags : tags.split(",").map((t) => t.trim());
    
    // 🛡️ Allow updating anonymity status
    if (isAnonymous !== undefined) post.isAnonymous = String(isAnonymous) === "true";

    const updatedPost = await post.save();
    res.status(200).json({ success: true, updatedPost });
  } catch (error) {
    res.status(500).json({ message: "Failed update." });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const clerkId = req.auth.userId;

    const user = await User.findOne({ clerkId });
    const post = await Post.findById(id);
    if (!post || !user) return res.status(404).json({ message: "Not found." });

    if (post.user.toString() !== user._id.toString()) {
      return res.status(403).json({ message: "Not authorized." });
    }

    await User.updateMany({ uploadedPosts: post._id }, { $pull: { uploadedPosts: post._id } });
    await User.updateMany({ likedPosts: post._id }, { $pull: { likedPosts: post._id } });
    await User.updateMany({ savedPosts: post._id }, { $pull: { savedPosts: post._id } });
    await Comment.deleteMany({ _id: { $in: post.comments } });

    for (const item of post.media) await deleteFromCloudinary(item.url, item.type);
    await post.deleteOne();

    res.status(200).json({ success: true, message: "Deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed delete." });
  }
};