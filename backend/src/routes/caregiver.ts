import express from "express";
import {
  getAllCaregivers,
  getCaregiverProfile,
  updateCaregiverProfile,
  applyForExam,
  getModules,
  completeModule,
} from "../controllers/caregiver.js";
import { caregiverOnly, adminOnly } from "../middlewares/auth.js";

const app = express.Router();

// Route - /api/v1/caregiver/ (Admin only)
app.get("/", adminOnly, getAllCaregivers);

// Route - /api/v1/caregiver/profile (Caregiver only)
app
  .route("/profile")
  .get(caregiverOnly, getCaregiverProfile)
  .patch(caregiverOnly, updateCaregiverProfile);

// Route - /api/v1/caregiver/apply-exam (Caregiver only)
app.post("/apply-exam",caregiverOnly, applyForExam);

// Route - /api/v1/caregiver/modules (Caregiver only)
app.get("/modules",caregiverOnly, getModules);

// Route - /api/v1/caregiver/modules/:moduleId/complete (Caregiver only)
app.post("/modules/:moduleId/complete",caregiverOnly, completeModule);

export default app;
