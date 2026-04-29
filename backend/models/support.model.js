import mongoose from "mongoose";

const supportSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt
);

const Support = mongoose.model("Support", supportSchema);
export default Support;