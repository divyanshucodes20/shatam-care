import express from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../controllers/auth.js";

const router = express.Router();

// Route: /api/v1/auth/register
router.post("/register", registerUser);

// Route: /api/v1/auth/login
router.post("/login", loginUser);

// Route: /api/v1/auth/me
router.get("/me", getCurrentUser);

export default router;
