import mongoose from "mongoose";
import Story from "../models/story.js";

// 1. CREATE STORY
export const createStory = async (req, res) => {
  try {
    // Check karo image upload hui hai ya nahi
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image",
      });
    }

    // Uploaded image ka URL
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    // Story database mein save karo
    const story = await Story.create({
      author: req.user.id,
      imageUrl,
    });

    res.status(201).json({
      message: "Story uploaded successfully",
      story,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 2. GET ACTIVE STORIES
export const getActiveStories = async (req, res) => {
  try {
    // Sirf woh stories lao jo expire nahi hui
    const stories = await Story.find({
      expiresAt: { $gt: new Date() },
    })
      .populate("author", "username profilePicture")
      .populate("viewers", "username")
      .sort({ createdAt: -1 });

    res.status(200).json({
      stories,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 3. MARK STORY AS VIEWED
export const markStoryViewed = async (req, res) => {
  try {
    const { id } = req.params;

    // Story ID validate karo
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid story ID",
      });
    }

    // Active story find karo
    const story = await Story.findOne({
      _id: id,
      expiresAt: { $gt: new Date() },
    });

    if (!story) {
      return res.status(404).json({
        message: "Story not found or expired",
      });
    }

    // User ko viewers mein add karo
    // $addToSet duplicate user save nahi karta
    await Story.findByIdAndUpdate(id, {
      $addToSet: {
        viewers: req.user.id,
      },
    });

    res.status(200).json({
      message: "Story marked as viewed",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// 4. DELETE OWN STORY
export const deleteStory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid story ID",
      });
    }

    // Sirf apni story delete kar sakta hai
    const story = await Story.findOneAndDelete({
      _id: id,
      author: req.user.id,
    });

    if (!story) {
      return res.status(404).json({
        message: "Story not found or you cannot delete it",
      });
    }

    res.status(200).json({
      message: "Story deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};