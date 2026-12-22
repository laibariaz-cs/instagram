
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
  createPost,
  getAllPosts,
  getSinglePost,
  deletePost,
  toggleLike,
  addComment,
  getComments,
} from "../controllers/postcontroller.js";

const router = express.Router();

// Feed
router.get("/", authMiddleware, getAllPosts);

// Create post with image upload
router.post(
  "/",
  authMiddleware,
  upload.single("image"),
  createPost
);

// Single post
router.get("/:id", authMiddleware, getSinglePost);

// Delete own post
router.delete("/:id", authMiddleware, deletePost);

// Like / Unlike
router.put("/:id/like", authMiddleware, toggleLike);

// Add comment
router.post("/:id/comments", authMiddleware, addComment);

// Get comments
router.get("/:id/comments", authMiddleware, getComments);

export default router;
