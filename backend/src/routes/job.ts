import express from "express";
import {
  getAvailableJobs,
  applyForJob,
  getMyJobs,
  updateJobStatus,
  submitFeedback
} from "../controllers/job.js";
import { authenticate } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";

const router = express.Router();

// Public routes
router.get("/available", getAvailableJobs);

// Protected routes
router.use(authenticate);

// Caregiver routes
router.post("/:jobId/apply", authorize("caregiver"), applyForJob);
router.get("/my-jobs", authorize("caregiver"), getMyJobs);
router.patch("/:jobId/status", authorize("caregiver"), updateJobStatus);

// Feedback routes (accessible by both caregiver and care seeker)
router.post("/:jobId/feedback", authorize(["caregiver", "careseeker"]), submitFeedback);

export default router;
