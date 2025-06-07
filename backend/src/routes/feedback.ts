import express from "express";
import { auth } from "../middlewares/auth.js";
import {
  getJobFeedback,
  getFeedbackForCaregiver,
  getFeedbackForCareSeeker,
  getCaregiverRating,
  getCareSeekerRating,
} from "../controllers/feedback.js";

const router = express.Router();

// GET /feedback/jobs/:jobId - Get feedback for a specific job
router.get("/jobs/:jobId", auth, getJobFeedback);

// GET /feedback/caregivers/:caregiverId - All feedback for caregiver
router.get("/caregivers/:caregiverId", auth, getFeedbackForCaregiver);

// GET /feedback/careseekers/:careSeekerId - All feedback for care seeker
router.get("/careseekers/:careSeekerId", auth, getFeedbackForCareSeeker);

// GET /feedback/caregivers/:caregiverId/rating - Caregiver rating
router.get("/caregivers/:caregiverId/rating", auth, getCaregiverRating);

// GET /feedback/careseekers/:careSeekerId/rating - Care seeker rating
router.get("/careseekers/:careSeekerId/rating", auth, getCareSeekerRating);

export default router;
