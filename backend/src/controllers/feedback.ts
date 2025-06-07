import { NextFunction, Request, Response } from "express";
import { Job } from "../models/job.js";
import { Caregiver } from "../models/caregiver.js";
import { CareSeeker } from "../models/careseeker.js";
import { TryCatch } from "../middlewares/error.js";
import ErrorHandler from "../utils/utility-class.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.js";

// Get feedback for a specific job
export const getJobFeedback = TryCatch(async (req: Request, res: Response) => {
  const { jobId } = req.params;

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ErrorHandler("Job not found", 404);
  }

  const isAuthorized =
    req.user?.role === "admin" ||
    (req.user?.role === "caregiver" && job.caregiver?.user.toString() === req.user?._id.toString()) ||
    (req.user?.role === "careseeker" && job.careSeeker?.user.toString() === req.user?._id.toString());

  if (!isAuthorized) {
    throw new ErrorHandler("Not authorized to view feedback", 403);
  }

  res.status(200).json({
    success: true,
    feedback: job.feedback
  });
});

// Get all feedback for a user
export const getUserFeedback = TryCatch(async (req: Request, res: Response) => {
  const userId = req.user?._id;
  if (!userId) {
    throw new ErrorHandler("User not authenticated", 401);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ErrorHandler("User not found", 404);
  }

  let jobs;
  if (user.role === "caregiver") {
    jobs = await Job.find({ caregiver: userId })
      .populate("careSeeker", "user patientDetails")
      .select("feedback");
  } else if (user.role === "careseeker") {
    jobs = await Job.find({ careSeeker: userId })
      .populate("caregiver", "user")
      .select("feedback");
  }

  res.status(200).json({
    success: true,
    feedback: jobs?.map(job => job.feedback) || []
  });
});

// Get all feedback for a caregiver
export const getFeedbackForCaregiver = async (req: Request, res: Response) => {
  try {
    const jobs = await Job.find({
      caregiver: req.params.caregiverId,
      status: "completed",
      "feedback.careSeekerToCaregiver": { $exists: true },
    })
      .select("feedback.careSeekerToCaregiver")
      .sort({ "feedback.careSeekerToCaregiver.date": -1 });

    const feedback = jobs.map((job) => job.feedback.careSeekerToCaregiver);
    res.json(feedback);
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching caregiver feedback", error: error.message });
  }
};

// Get all feedback for a care seeker
export const getFeedbackForCareSeeker = async (req: Request, res: Response) => {
  try {
    const jobs = await Job.find({
      careSeeker: req.params.careSeekerId,
      status: "completed",
      "feedback.caregiverToCareSeeker": { $exists: true },
    })
      .select("feedback.caregiverToCareSeeker")
      .sort({ "feedback.caregiverToCareSeeker.date": -1 });

    const feedback = jobs.map((job) => job.feedback.caregiverToCareSeeker);
    res.json(feedback);
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching care seeker feedback", error: error.message });
  }
};

// Get average rating for a caregiver
export const getCaregiverRating = async (req: Request, res: Response) => {
  try {
    const caregiver = await Caregiver.findById(req.params.caregiverId);

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver not found" });
    }

    res.json({
      averageRating: caregiver.rating,
      totalRatings: caregiver.totalRatings,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching caregiver rating", error: error.message });
  }
};

// Get average rating for a care seeker
export const getCareSeekerRating = async (req: Request, res: Response) => {
  try {
    const careSeeker = await CareSeeker.findById(req.params.careSeekerId);

    if (!careSeeker) {
      return res.status(404).json({ message: "Care seeker not found" });
    }

    res.json({
      averageRating: careSeeker.rating,
      totalRatings: careSeeker.totalRatings,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching care seeker rating", error: error.message });
  }
};

export const auth = TryCatch(async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ErrorHandler("Authorization token missing or invalid", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new ErrorHandler("User not found", 401));
    }

    req.user = user; // Attach user to request
    next();
  } catch (error) {
    return next(new ErrorHandler("Invalid or expired token", 401));
  }
});
