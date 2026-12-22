
import mongoose from "mongoose";

// Story Schema
const storySchema = new mongoose.Schema(
  {
    // Story kis user ne upload ki
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Uploaded image ka URL
    imageUrl: {
      type: String,
      required: true,
    },

    // Jin users ne story dekhi
    viewers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Story upload hone ke 24 hours baad expire
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      expires: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Model
const Story =
  mongoose.models.Story || mongoose.model("Story", storySchema);

export default Story;
