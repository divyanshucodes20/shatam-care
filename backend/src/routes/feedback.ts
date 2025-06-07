import express from "express";
import { authenticate } from "../middlewares/auth.js";
import {
  getJobFeedback,
  getFeedbackForCaregiver,
  getFeedbackForCareSeeker,
  getCaregiverRating,
  getCareSeekerRating,
} from "../controllers/feedback.js";

const router = express.Router();

// GET /feedback/jobs/:jobId - Get feedback for a specific job
router.get("/jobs/:jobId", authenticate, getJobFeedback);

// GET /feedback/caregivers/:caregiverId - All feedback for caregiver
router.get("/caregivers/:caregiverId", authenticate, getFeedbackForCaregiver);

// GET /feedback/careseekers/:careSeekerId - All feedback for care seeker
router.get("/careseekers/:careSeekerId", authenticate, getFeedbackForCareSeeker);

// GET /feedback/caregivers/:caregiverId/rating - Caregiver rating
router.get("/caregivers/:caregiverId/rating", authenticate, getCaregiverRating);

// GET /feedback/careseekers/:careSeekerId/rating - Care seeker rating
router.get("/careseekers/:careSeekerId/rating", authenticate, getCareSeekerRating);

export default router;
