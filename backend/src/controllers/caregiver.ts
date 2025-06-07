import { Request, Response } from "express";

import { getCaregiverCache, setCaregiverCache, deleteCaregiverCache } from '../services/redisService.js';
import ErrorHandler from '../utils/utility-class.js';
import { TryCatch } from '../middlewares/error.js';
import { Caregiver } from "../models/caregiver.js";
import { Module } from "../models/module.js";

// Admin: Get all caregivers
export const getAllCaregivers = async (req: Request, res: Response) => {
  try {
    const caregivers = await Caregiver.find()
      .populate("user", "email phoneNumber")
      .select("-__v");
    res.json(caregivers);
  } catch (error) {
    // @ts-ignore
    res.status(500).json({ message: "Error fetching caregivers", error: error.message });
  }
};

// Caregiver: Get own profile
export const getCaregiverProfile = TryCatch(async (req: Request, res: Response) => {
  const userId = req.user?._id.toString();

  // Try to get from cache first
  let caregiver = await getCaregiverCache(userId);

  if (!caregiver) {
    // If not in cache, get from database
    caregiver = await Caregiver.findOne({ user: userId });
    
    if (caregiver) {
      // Cache the result
      await setCaregiverCache(userId, caregiver);
    }
  }

  if (!caregiver) {
    throw new ErrorHandler('Caregiver profile not found', 404);
  }

  res.status(200).json({
    success: true,
    caregiver
  });
});

// Caregiver: Update profile
export const updateCaregiverProfile = TryCatch(async (req: Request, res: Response) => {
  const userId = req.user?._id.toString();
  const updateData = req.body;

  const caregiver = await Caregiver.findOneAndUpdate(
    { user: userId },
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!caregiver) {
    throw new ErrorHandler('Caregiver profile not found', 404);
  }

  // Update cache with new data
  await setCaregiverCache(userId, caregiver);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    caregiver
  });
});

// Caregiver: Apply for exam
export const applyForExam = async (req: Request, res: Response) => {
  try {
    const caregiver = await Caregiver.findOne({ user: req.user?._id });

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver profile not found" });
    }

    if (caregiver.level !== "learner") {
      return res.status(400).json({ message: "Only learners can apply for the exam" });
    }

    caregiver.examStatus.hasApplied = true;
    caregiver.examStatus.lastExamDate = new Date();
    await caregiver.save();

    res.json({ message: "Exam application submitted successfully" });
  } catch (error) {
    // @ts-ignore
    res.status(500).json({ message: "Error applying for exam", error: error.message });
  }
};

// Caregiver: Get modules
export const getModules = async (req: Request, res: Response) => {
  try {
    const caregiver = await Caregiver.findOne({ user: req.user?._id });

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver profile not found" });
    }

    const modules = await Module.find({
      level: caregiver.level,
      isActive: true,
    }).select("-quiz");

    res.json(modules);
  } catch (error) {
    // @ts-ignore
    res.status(500).json({ message: "Error fetching modules", error: error.message });
  }
};

// Caregiver: Mark module as completed
export const completeModule = async (req: Request, res: Response) => {
  try {
    // @ts-ignore
    const caregiver = await Caregiver.findOne({ user: req.user._id });

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver profile not found" });
    }

    const module = await Module.findById(req.params.moduleId);
    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    const isCompleted = caregiver.completedModules.some(
      // @ts-ignore
      (m) => m.moduleId.toString() === req.params.moduleId
    );

    if (isCompleted) {
      return res.status(400).json({ message: "Module already completed" });
    }

    caregiver.completedModules.push({
      moduleId: module._id,
      completedAt: new Date(),
    });

    await caregiver.save();
    res.json({ message: "Module marked as completed" });
  } catch (error) {
    // @ts-ignore
    res.status(500).json({ message: "Error completing module", error: error.message });
  }
};

// Get caregiver's completed modules
export const getCompletedModules = TryCatch(async (req: Request, res: Response) => {
  const userId = req.user?._id.toString();

  // Try to get from cache first
  let caregiver = await getCaregiverCache(userId);

  if (!caregiver) {
    // If not in cache, get from database
    caregiver = await Caregiver.findOne({ user: userId })
      .populate('completedModules.moduleId');
    
    if (caregiver) {
      // Cache the result
      await setCaregiverCache(userId, caregiver);
    }
  }

  if (!caregiver) {
    throw new ErrorHandler('Caregiver profile not found', 404);
  }

  res.status(200).json({
    success: true,
    completedModules: caregiver.completedModules
  });
});

// Update caregiver's exam status
export const updateExamStatus = TryCatch(async (req: Request, res: Response) => {
  const userId = req.user?._id.toString();
  const { hasPassed } = req.body;

  const caregiver = await Caregiver.findOneAndUpdate(
    { user: userId },
    { 
      $set: { 
        'examStatus.hasPassed': hasPassed,
        'examStatus.lastExamDate': new Date()
      }
    },
    { new: true }
  );

  if (!caregiver) {
    throw new ErrorHandler('Caregiver profile not found', 404);
  }

  // Update cache with new data
  await setCaregiverCache(userId, caregiver);

  res.status(200).json({
    success: true,
    message: 'Exam status updated successfully',
    examStatus: caregiver.examStatus
  });
});

// Update caregiver's availability
export const updateAvailability = TryCatch(async (req: Request, res: Response) => {
  const userId = req.user?._id.toString();
  const { availability } = req.body;

  const caregiver = await Caregiver.findOneAndUpdate(
    { user: userId },
    { $set: { availability } },
    { new: true }
  );

  if (!caregiver) {
    throw new ErrorHandler('Caregiver profile not found', 404);
  }

  // Update cache with new data
  await setCaregiverCache(userId, caregiver);

  res.status(200).json({
    success: true,
    message: 'Availability updated successfully',
    availability: caregiver.availability
  });
});
