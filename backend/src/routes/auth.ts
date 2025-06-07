import express from "express";
import {
  register,
  requestOTP,
  verifyOTPAndLogin,
} from "../controllers/authController.js";
import { authenticate } from "../middlewares/auth.js";
import { User } from "../models/user.js";

const router = express.Router();

// Route: /api/v1/auth/register
router.post("/register", register);

// Route: /api/v1/auth/request-otp
router.post("/request-otp", requestOTP);

// Route: /api/v1/auth/verify-otp
router.post("/verify-otp", verifyOTPAndLogin);

// Route: /api/v1/auth/me
router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user?._id).select("-__v");
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Error fetching user", error });
  }
});

export default router;
