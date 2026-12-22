
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import {
  getMyProfile,
  updateMyProfile,
  getUserProfile,
} from "../controllers/usercontroller.js";

const router = express.Router();

// Apni profile dekhna
router.get("/profile/me", authMiddleware, getMyProfile);

// Apni profile update karna + picture upload
router.put(
  "/profile/me",
  authMiddleware,
  upload.single("profilePicture"),
  updateMyProfile
);

// Kisi doosre user ki profile dekhna
router.get("/profile/:id", authMiddleware, getUserProfile);

export default router;
