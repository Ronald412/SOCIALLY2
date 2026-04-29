import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    // --- ADMIN & ROLE FEATURES ---
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
    isBanned: {
      type: Boolean,
      default: false,
    },
    // --- NEW COLLEGE FEATURES ---
    registrationNumber: {
      type: String,
      unique: true,
      sparse: true, 
    },
    isVerifiedStudent: {
      type: Boolean,
      default: false,
    },
    currentStudyStatus: {
      type: String,
      default: null, 
    },
    currentActivity: {
       type: String, default: "" 
    },
    // --- EXISTING SOCIAL IMPLEMENTATIONS ---
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    likedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
    savedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
    uploadedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;