import mongoose from "mongoose";

const lostAndFoundSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    enum: ["Electronics", "Documents", "Keys", "Clothing", "Other"], 
    default: "Other" 
  },
  status: { type: String, enum: ["Lost", "Found"], required: true },
  location: { type: String, required: true },
  media: [{ url: String, type: { type: String, default: "image" } }],
  isResolved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("LostAndFound", lostAndFoundSchema);