import { Request, Response } from "express";
import Job from "../models/job.js";
import { TryCatch } from "../middlewares/error.js";

// GET /jobs/available
export const getAvailableJobs = TryCatch(async (req: Request, res: Response) => {
  const caregiver = req.caregiver;

  const jobs = await Job.find({
    status: "open",
    "requirements.level": caregiver.level,
  })
    .populate("careSeeker", "user patientDetails address")
    .sort({ createdAt: -1 });

  res.status(200).json(jobs);
});

// POST /jobs/:jobId/apply
export const applyForJob = TryCatch(async (req: Request, res: Response) => {
  const caregiver = req.caregiver;

  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: "Job not found" });

  if (job.status !== "open")
    return res.status(400).json({ message: "Job is no longer available" });

  if (job.requirements.level !== caregiver.level)
    return res.status(400).json({ message: "Job requirements do not match your level" });

  job.caregiver = caregiver._id;
  job.status = "assigned";
  await job.save();

  res.status(200).json({ message: "Successfully applied for the job" });
});

// GET /jobs/my-jobs
export const getMyJobs = TryCatch(async (req: Request, res: Response) => {
  const caregiver = req.caregiver;

  const jobs = await Job.find({ caregiver: caregiver._id })
    .populate("careSeeker", "user patientDetails address")
    .sort({ createdAt: -1 });

  res.status(200).json(jobs);
});

// PATCH /jobs/:jobId/status
export const updateJobStatus = TryCatch(async (req: Request, res: Response) => {
  const caregiver = req.caregiver;
  const updates = Object.keys(req.body);
  const allowedUpdates = ["status"];
  const isValid = updates.every((u) => allowedUpdates.includes(u));

  if (!isValid) return res.status(400).json({ message: "Invalid update fields" });

  const job = await Job.findOne({
    _id: req.params.jobId,
    caregiver: caregiver._id,
  });

  if (!job) return res.status(404).json({ message: "Job not found" });

  updates.forEach((key) => (job[key] = req.body[key]));
  await job.save();

  // Update caregiver experience & level if completed
  if (job.status === "completed") {
    caregiver.completedJobs += 1;
    caregiver.experience += 1;

    const jobs = caregiver.completedJobs;
    if (jobs >= 100) caregiver.level = "level5";
    else if (jobs >= 50) caregiver.level = "level4";
    else if (jobs >= 25) caregiver.level = "level3";
    else if (jobs >= 10) caregiver.level = "level2";

    await caregiver.save();
  }

  res.status(200).json(job);
});

// POST /jobs/:jobId/feedback
export const submitCareSeekerFeedback = TryCatch(async (req: Request, res: Response) => {
  const caregiver = req.caregiver;

  const job = await Job.findOne({
    _id: req.params.jobId,
    caregiver: caregiver._id,
    status: "completed",
  });

  if (!job) return res.status(404).json({ message: "Completed job not found" });

  if (job.feedback?.caregiverToCareSeeker)
    return res.status(400).json({ message: "Feedback already submitted" });

  job.feedback.caregiverToCareSeeker = {
    ...req.body,
    date: new Date(),
  };

  await job.save();
  res.status(200).json({ message: "Feedback submitted successfully" });
});
