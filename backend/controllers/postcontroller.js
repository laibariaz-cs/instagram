
import mongoose from "mongoose";
import Post from "../models/Post.js";

// 1. CREATE POST
export const createPost = async (req, res) => {
  try {
    const { caption } = req.body;

    // Uploaded image ka URL
    const imageUrl = req.file
      ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`
      : "";

    // Image ya caption mein se kuch hona zaroori hai
    if (!imageUrl && (!caption || !caption.trim())) {
      return res.status(400).json({
        message: "Please add an image or caption",
      });
    }

    // Hashtags handle karna
    let hashtags = req.body.hashtags || [];

    if (typeof hashtags === "string") {
      hashtags = hashtags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean);
    } else if (Array.isArray(hashtags)) {
      hashtags = hashtags
        .map((tag) => String(tag).trim().replace(/^#/, ""))
        .filter(Boolean);
    }

    // MongoDB mein post save karna
    const newPost = await Post.create({
      author: req.user.id,
      imageUrl,
      caption: caption ? caption.trim() : "",
      hashtags,
    });

    await newPost.populate("author", "username");

    return res.status(201).json({
      message: "Post created successfully",
      post: newPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Post creation failed",
      error: error.message,
    });
  }
};


// 2. GET ALL POSTS
export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username")
      .populate("comments.user", "username")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Posts fetched successfully",
      posts,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch posts",
      error: error.message,
    });
  }
};


// 3. GET SINGLE POST
export const getSinglePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id)
      .populate("author", "username")
      .populate("likes", "username")
      .populate("comments.user", "username");

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    return res.status(200).json({ post });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch post",
      error: error.message,
    });
  }
};


// 4. DELETE OWN POST
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only delete your own post",
      });
    }

    await post.deleteOne();

    return res.status(200).json({
      message: "Post deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Post deletion failed",
      error: error.message,
    });
  }
};


// 5. LIKE / UNLIKE POST
export const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const userId = req.user.id;

    const alreadyLiked = post.likes.some(
      (likeId) => likeId.toString() === userId
    );

    if (alreadyLiked) {
      post.likes.pull(userId);
    } else {
      post.likes.push(userId);
    }

    await post.save();

    return res.status(200).json({
      message: alreadyLiked ? "Post unliked" : "Post liked",
      likesCount: post.likes.length,
      isLiked: !alreadyLiked,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Like action failed",
      error: error.message,
    });
  }
};


// 6. ADD COMMENT
export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty",
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    post.comments.push({
      user: req.user.id,
      text: text.trim(),
    });

    await post.save();
    await post.populate("comments.user", "username");

    return res.status(201).json({
      message: "Comment added successfully",
      comments: post.comments,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Comment addition failed",
      error: error.message,
    });
  }
};


// 7. GET POST COMMENTS
export const getComments = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(id)
      .populate("comments.user", "username");

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    return res.status(200).json({
      comments: post.comments,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch comments",
      error: error.message,
    });
  }
};
