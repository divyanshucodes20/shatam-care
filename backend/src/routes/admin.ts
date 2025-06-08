import express from "express";
import {
  getAllUsers,
  getPendingCaregivers,
  approveCaregiver,
  getExamApplications,
  processExamResult,
  createModule,
  updateModule,
  getAllCareSeekers,
} from "../controllers/admin.js";

import { adminOnly } from "../middlewares/auth.js";
import { triggerSOS } from "../controllers/sos.js";

const router = express.Router();


router.post("/sos",triggerSOS);
// Route: /api/v1/admin/users
router.get("/users", adminOnly, getAllUsers);

// Route: /api/v1/admin/caregivers/pending
router.get("/caregivers/pending", adminOnly, getPendingCaregivers);

// Route: /api/v1/admin/caregivers/:caregiverId/approve
router.patch("/caregivers/:caregiverId/approve", adminOnly, approveCaregiver);

// Route: /api/v1/admin/exams
router.get("/exams", adminOnly, getExamApplications);

// Route: /api/v1/admin/exams/:caregiverId
router.patch("/exams/:caregiverId", adminOnly, processExamResult);

// Route: /api/v1/admin/modules
router.post("/modules", adminOnly, createModule);

// Route: /api/v1/admin/modules/:moduleId
router.patch("/modules/:moduleId", adminOnly, updateModule);

// Route: /api/v1/admin/careseekers
router.get("/careseekers", adminOnly, getAllCareSeekers);

export default router;
