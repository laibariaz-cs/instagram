
import User from "../models/user.js";
import Post from "../models/Post.js";

// GET MY PROFILE
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const posts = await Post.find({
      author: req.user.id,
    })
      .populate("author", "username profilePicture")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Profile fetched successfully",
      user,
      posts,
      postsCount: posts.length,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Profile loading failed",
      error: error.message,
    });
  }
};


// UPDATE MY PROFILE
export const updateMyProfile = async (req, res) => {
  try {
    const { username, bio } = req.body;

    const updateData = {};

    // Update username
    if (username !== undefined) {
      if (!username.trim()) {
        return res.status(400).json({
          message: "Username cannot be empty",
        });
      }

      updateData.username = username.trim();
    }

    // Update bio
    if (bio !== undefined) {
      updateData.bio = bio.trim();
    }

    // If user uploads a new profile picture
    if (req.file) {
      updateData.profilePicture =
        `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Profile update failed",
      error: error.message,
    });
  }
};


// GET ANY USER PROFILE
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const posts = await Post.find({
      author: req.params.id,
    })
      .populate("author", "username profilePicture")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "User profile fetched successfully",
      user,
      posts,
      postsCount: posts.length,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Profile loading failed",
      error: error.message,
    });
  }
};
