import { Request, Response } from "express";
import CareSeeker from "../models/careSeeker.js";
import Job from "../models/job.js";

export const getCareSeekerProfile = async (req: Request, res: Response) => {
  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user._id })
      .populate("user", "email phoneNumber")
      .select("-__v");

    if (!careSeeker) {
      return res.status(404).json({ message: "Care seeker profile not found" });
    }

    return res.json(careSeeker);
  } catch (error) {
    console.error("Error fetching care seeker profile:", error);
    return res.status(500).json({ message: "Error fetching profile" });
  }
};

export const updateCareSeekerProfile = async (req: Request, res: Response) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ["patientDetails", "address", "emergencyContact"];
  const isValid = updates.every((key) => allowedUpdates.includes(key));

  if (!isValid) {
    return res.status(400).json({ message: "Invalid updates" });
  }

  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user._id });

    if (!careSeeker) {
      return res.status(404).json({ message: "Care seeker profile not found" });
    }

    updates.forEach((key) => {
      (careSeeker as any)[key] = req.body[key];
    });

    await careSeeker.save();
    return res.json(careSeeker);
  } catch (error) {
    console.error("Error updating care seeker profile:", error);
    return res.status(500).json({ message: "Error updating profile" });
  }
};

export const createJob = async (req: Request, res: Response) => {
  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user._id });

    if (!careSeeker) {
      return res.status(404).json({ message: "Care seeker profile not found" });
    }

    const job = new Job({
      ...req.body,
      careSeeker: careSeeker._id,
    });

    await job.save();

    careSeeker.activeJobs.push(job._id);
    await careSeeker.save();

    return res.status(201).json(job);
  } catch (error) {
    console.error("Error creating job:", error);
    return res.status(500).json({ message: "Error creating job" });
  }
};

export const getJobs = async (req: Request, res: Response) => {
  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user._id });

    if (!careSeeker) {
      return res.status(404).json({ message: "Care seeker profile not found" });
    }

    const jobs = await Job.find({ careSeeker: careSeeker._id })
      .populate("caregiver", "user")
      .sort({ createdAt: -1 });

    return res.json(jobs);
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return res.status(500).json({ message: "Error fetching jobs" });
  }
};

export const updateJobStatus = async (req: Request, res: Response) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ["status"];
  const isValid = updates.every((key) => allowedUpdates.includes(key));

  if (!isValid) {
    return res.status(400).json({ message: "Invalid updates" });
  }

  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user._id });

    if (!careSeeker) {
      return res.status(404).json({ message: "Care seeker profile not found" });
    }

    const job = await Job.findOne({
      _id: req.params.jobId,
      careSeeker: careSeeker._id,
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    updates.forEach((key) => {
      (job as any)[key] = req.body[key];
    });

    await job.save();

    if (job.status === "completed") {
      careSeeker.activeJobs = careSeeker.activeJobs.filter(
        (id) => id.toString() !== job._id.toString()
      );
      careSeeker.completedJobs.push(job._id);
      await careSeeker.save();
    }

    return res.json(job);
  } catch (error) {
    console.error("Error updating job status:", error);
    return res.status(500).json({ message: "Error updating job status" });
  }
};

export const submitFeedback = async (req: Request, res: Response) => {
  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user._id });

    if (!careSeeker) {
      return res.status(404).json({ message: "Care seeker profile not found" });
    }

    const job = await Job.findOne({
      _id: req.params.jobId,
      careSeeker: careSeeker._id,
      status: "completed",
    });

    if (!job) {
      return res.status(404).json({ message: "Completed job not found" });
    }

    if (job.feedback?.careSeekerToCaregiver) {
      return res.status(400).json({ message: "Feedback already submitted" });
    }

    job.feedback = job.feedback || {};
    job.feedback.careSeekerToCaregiver = {
      ...req.body,
      date: new Date(),
    };

    await job.save();
    return res.json({ message: "Feedback submitted successfully" });
  } catch (error) {
    console.error("Error submitting feedback:", error);
    return res.status(500).json({ message: "Error submitting feedback" });
  }
};
