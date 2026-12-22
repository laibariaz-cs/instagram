import express from "express";

// Authentication middleware
import authMiddleware from "../middleware/authMiddleware.js";

// Image upload middleware
import upload from "../middleware/uploadMiddleware.js";

// Story controller functions
import {
  createStory,
  getActiveStories,
  markStoryViewed,
  deleteStory,
} from "../controllers/storycontroller.js";

const router = express.Router();

// Upload new story
router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  createStory
);

// Get all active stories
router.get(
  "/",
  authMiddleware,
  getActiveStories
);

// Mark story as viewed
router.put(
  "/:id/view",
  authMiddleware,
  markStoryViewed
);

// Delete own story
router.delete(
  "/:id",
  authMiddleware,
  deleteStory
);

export default router;