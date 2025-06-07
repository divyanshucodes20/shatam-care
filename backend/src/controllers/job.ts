import { Request, Response } from "express";
import { Job } from "../models/job.js";
import { getJobCache, setJobCache, deleteJobCache } from "../services/redisService.js";
import ErrorHandler from "../utils/utility-class.js";
import { TryCatch } from "../middlewares/error.js";

// GET /jobs/available
export const getAvailableJobs = TryCatch(async (req: Request, res: Response) => {
  const jobs = await Job.find({ status: "open" })
    .populate("careSeeker", "user patientDetails")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    jobs
  });
});

// POST /jobs/:jobId/apply
export const applyForJob = TryCatch(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const caregiverId = req.caregiver?._id;

  if (!caregiverId) {
    throw new ErrorHandler("Caregiver not authenticated", 401);
  }

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ErrorHandler("Job not found", 404);
  }

  if (job.status !== "open") {
    throw new ErrorHandler("Job is no longer available", 400);
  }

  job.caregiver = caregiverId;
  job.status = "assigned";
  await job.save();

  // Update cache
  await setJobCache(jobId, job);

  res.status(200).json({
    success: true,
    message: "Successfully applied for the job",
    job
  });
});

// GET /jobs/my-jobs
export const getMyJobs = TryCatch(async (req: Request, res: Response) => {
  const caregiverId = req.caregiver?._id;

  if (!caregiverId) {
    throw new ErrorHandler("Caregiver not authenticated", 401);
  }

  const jobs = await Job.find({ caregiver: caregiverId })
    .populate("careSeeker", "user patientDetails")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    jobs
  });
});

// PATCH /jobs/:jobId/status
export const updateJobStatus = TryCatch(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { status } = req.body;
  const caregiverId = req.caregiver?._id;

  if (!caregiverId) {
    throw new ErrorHandler("Caregiver not authenticated", 401);
  }

  const job = await Job.findOne({ _id: jobId, caregiver: caregiverId });
  if (!job) {
    throw new ErrorHandler("Job not found", 404);
  }

  job.status = status;
  await job.save();

  // Update cache
  await setJobCache(jobId, job);

  res.status(200).json({
    success: true,
    message: "Job status updated successfully",
    job
  });
});

// POST /jobs/:jobId/feedback
export const submitFeedback = TryCatch(async (req: Request, res: Response) => {
  const { jobId } = req.params;
  const { rating, comment } = req.body;
  const userId = req.user?._id;

  if (!userId) {
    throw new ErrorHandler("User not authenticated", 401);
  }

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ErrorHandler("Job not found", 404);
  }

  // Check if the user is authorized to submit feedback
  if (job.careSeeker.toString() !== userId.toString() && 
      job.caregiver?.toString() !== userId.toString()) {
    throw new ErrorHandler("Not authorized to submit feedback", 403);
  }

  // Check if job is completed
  if (job.status !== "completed") {
    throw new ErrorHandler("Feedback can only be submitted for completed jobs", 400);
  }

  // Update feedback based on user role
  if (job.careSeeker.toString() === userId.toString()) {
    if (job.feedback.careSeekerToCaregiver) {
      throw new ErrorHandler("Feedback already submitted by care seeker", 400);
    }
    job.feedback.careSeekerToCaregiver = {
      rating,
      comment,
      date: new Date()
    };
  } else {
    if (job.feedback.caregiverToCareSeeker) {
      throw new ErrorHandler("Feedback already submitted by caregiver", 400);
    }
    job.feedback.caregiverToCareSeeker = {
      rating,
      comment,
      date: new Date()
    };
  }

  await job.save();

  // Update cache
  await setJobCache(jobId, job);

  res.status(200).json({
    success: true,
    message: "Feedback submitted successfully",
    job
  });
});
