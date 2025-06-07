import express from "express";
import {
  getAvailableJobs,
  applyForJob,
  getMyJobs,
  updateJobStatus,
  submitCareSeekerFeedback,
} from "../controllers/job.js";
import { auth } from "../middlewares/auth.js";
import { caregiverOnly } from "../middlewares/auth.js";

const router = express.Router();

// All routes require auth + caregiverOnly
router.use(auth, caregiverOnly);

router.get("/available", getAvailableJobs);
router.post("/:jobId/apply", applyForJob);
router.get("/my-jobs", getMyJobs);
router.patch("/:jobId/status", updateJobStatus);
router.post("/:jobId/feedback", submitCareSeekerFeedback);

export default router;
