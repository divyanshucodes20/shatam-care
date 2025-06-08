import express from "express";
import {
  getCareSeekerProfile,
  updateCareSeekerProfile,
  createJob,
  getJobs,
  updateJobStatus,
  submitFeedback,
  matchBestCaregivers,
} from "../controllers/careseeker.js";
import { careseekerOnly } from "../middlewares/auth.js";

const router = express.Router();

// Apply careseekerOnly middleware to all routes in this router
router.use(careseekerOnly);

router.get("/profile", getCareSeekerProfile);
router.patch("/profile", updateCareSeekerProfile);

router.post("/jobs", createJob);
router.get("/jobs", getJobs);
router.patch("/jobs/:jobId", updateJobStatus);

router.post("/jobs/:jobId/feedback", submitFeedback);
router.get("/matched-caregivers",matchBestCaregivers);

export default router;
