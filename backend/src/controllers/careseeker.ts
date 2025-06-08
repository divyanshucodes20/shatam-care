import { Request, Response } from "express";
import { getCareSeekerCache, setCareSeekerCache, deleteCareSeekerCache } from '../services/redisService.js';
import ErrorHandler from '../utils/utility-class.js';
import { TryCatch } from '../middlewares/error.js';
import { CareSeeker } from "../models/careseeker.js";
import { Job } from "../models/job.js";
import { Caregiver } from "../models/caregiver.js";

export const getCareSeekerProfile = TryCatch(async (req: Request, res: Response) => {
  const userId = (req.user as { _id: string })._id.toString();

  // Try to get from cache first
  let careSeeker = await getCareSeekerCache(userId);

  if (!careSeeker) {
    // If not in cache, get from database
    careSeeker = await CareSeeker.findOne({ user: userId })
      .populate("user", "email phoneNumber")
      .select("-__v");
    
    if (careSeeker) {
      // Cache the result
      await setCareSeekerCache(userId, careSeeker);
    }
  }

  if (!careSeeker) {
    throw new ErrorHandler('Care seeker profile not found', 404);
  }

  res.status(200).json({
    success: true,
    careSeeker
  });
});

export const updateCareSeekerProfile = TryCatch(async (req: Request, res: Response) => {
  const userId = (req.user as { _id: string })._id.toString();
  const updateData = req.body;

  const careSeeker = await CareSeeker.findOneAndUpdate(
    { user: userId },
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!careSeeker) {
    throw new ErrorHandler('Care seeker profile not found', 404);
  }

  // Update cache with new data
  await setCareSeekerCache(userId, careSeeker);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    careSeeker
  });
});

export const createJob = async (req: Request, res: Response) => {
  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user?._id });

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

export const getJobs = TryCatch(async (req: Request, res: Response) => {
  const userId = (req.user as { _id: string })?._id.toString();

  // Try to get from cache first
  let careSeeker = await getCareSeekerCache(userId);

  if (!careSeeker) {
    // If not in cache, get from database
    careSeeker = await CareSeeker.findOne({ user: userId })
      .populate("jobs");
    
    if (careSeeker) {
      // Cache the result
      await setCareSeekerCache(userId, careSeeker);
    }
  }

  if (!careSeeker) {
    throw new ErrorHandler('Care seeker profile not found', 404);
  }

  res.status(200).json({
    success: true,
    jobs: careSeeker.jobs
  });
});

export const updateJobStatus = async (req: Request, res: Response) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ["status"];
  const isValid = updates.every((key) => allowedUpdates.includes(key));

  if (!isValid) {
    return res.status(400).json({ message: "Invalid updates" });
  }

  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user?._id });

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
        // @ts-ignore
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
    const careSeeker = await CareSeeker.findOne({ user: req.user?._id });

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

export const updatePatientDetails = TryCatch(async (req: Request, res: Response) => {
  const userId = (req.user as { _id: string })?._id.toString();
  const { patientDetails } = req.body;

  const careSeeker = await CareSeeker.findOneAndUpdate(
    { user: userId },
    { $set: { patientDetails } },
    { new: true }
  );

  if (!careSeeker) {
    throw new ErrorHandler('Care seeker profile not found', 404);
  }

  // Update cache with new data
  await setCareSeekerCache(userId, careSeeker);

  res.status(200).json({
    success: true,
    message: 'Patient details updated successfully',
    patientDetails: careSeeker.patientDetails
  });
});

export const updateEmergencyContact = TryCatch(async (req: Request, res: Response) => {
  const userId = (req.user as { _id: string })?._id.toString();
  const { emergencyContact } = req.body;

  const careSeeker = await CareSeeker.findOneAndUpdate(
    { user: userId },
    { $set: { emergencyContact } },
    { new: true }
  );

  if (!careSeeker) {
    throw new ErrorHandler('Care seeker profile not found', 404);
  }

  // Update cache with new data
  await setCareSeekerCache(userId, careSeeker);

  res.status(200).json({
    success: true,
    message: 'Emergency contact updated successfully',
    emergencyContact: careSeeker.emergencyContact
  });
});
export const matchBestCaregivers = TryCatch(async (req: Request, res: Response) => {
  const userId = (req.user as { _id: string })?._id.toString();

  const careSeeker = await CareSeeker.findOne({ user: userId });
  if (!careSeeker) throw new ErrorHandler('Care seeker profile not found', 404);

  const { patientDetails } = careSeeker;

  // Fetch caregivers
  const caregivers = await Caregiver.find();

  // Scoring function
  const ranked = caregivers.map((cg) => {
    let score = 0;

    // Match medical conditions to certifications
    interface PatientDetails {
      specialRequirements: string[];
      [key: string]: any;
    }

    interface CaregiverType {
      _id: string;
      certifications: string[];
      experience: number;
      rating: number;
      level: string;
      availability: { day: string }[];
      [key: string]: any;
    }

    const matchesSpecials: number = (patientDetails as PatientDetails).specialRequirements.filter((req: string) =>
      (cg as CaregiverType).certifications.includes(req)
    ).length;
    score += matchesSpecials * 10;

    // Experience boost
    score += cg.experience * 2;

    // Rating boost
    score += cg.rating * 5;

    // Level multiplier (higher level = more weight)
    const levelWeights: Record<string, number> = {
      learner: 0,
      level1: 1,
      level2: 2,
      level3: 3,
      level4: 4,
      level5: 5,
    };
    score += (levelWeights[cg.level] || 0) * 5;

    // Availability overlap (optional)
    interface Availability {
      day: string;
      [key: string]: any;
    }
    const availabilityScore: number = (cg.availability as Availability[]).some((av: Availability) => 
      ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].includes(av.day)
    ) ? 5 : 0;
    score += availabilityScore;

    return { caregiver: cg, score };
  });

  // Sort caregivers by score descending
  ranked.sort((a, b) => b.score - a.score);

  // Return top 5 matches
  res.status(200).json({
    success: true,
    message: 'Top matched caregivers retrieved successfully',
    matches: ranked.slice(0, 5).map(({ caregiver, score }) => ({
      caregiverId: caregiver._id,
      score,
      level: caregiver.level,
      rating: caregiver.rating,
      experience: caregiver.experience,
      certifications: caregiver.certifications,
      availability: caregiver.availability,
    })),
  });
});
