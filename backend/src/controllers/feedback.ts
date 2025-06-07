import { NextFunction, Request, Response } from "express";
import Job from "../models/job.js";
import Caregiver from "../models/caregiver.js";
import CareSeeker from "../models/careseeker.js";
import { TryCatch } from "../middlewares/error.js";
import ErrorHandler from "../utils/utility-class.js";

// Get feedback for a specific job
export const getJobFeedback = async (req: Request, res: Response) => {
  try {
    const job = await Job.findById(req.params.jobId)
      .populate("caregiver", "user")
      .populate("careSeeker", "user");

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const isAuthorized =
      req.user.role === "admin" ||
      (req.user.role === "caregiver" && job.caregiver?.user.toString() === req.user._id.toString()) ||
      (req.user.role === "careseeker" && job.careSeeker?.user.toString() === req.user._id.toString());

    if (!isAuthorized) {
      return res.status(403).json({ message: "Not authorized to view this feedback" });
    }

    res.json(job.feedback);
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching feedback", error: error.message });
  }
};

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
