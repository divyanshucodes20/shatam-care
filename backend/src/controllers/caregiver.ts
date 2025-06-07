import { Request, Response } from "express";
import Caregiver from "../models/caregiver.js";
import Module from "../models/module.js";

// Admin: Get all caregivers
export const getAllCaregivers = async (req: Request, res: Response) => {
  try {
    const caregivers = await Caregiver.find()
      .populate("user", "email phoneNumber")
      .select("-__v");
    res.json(caregivers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching caregivers", error: error.message });
  }
};

// Caregiver: Get own profile
export const getCaregiverProfile = async (req: Request, res: Response) => {
  try {
    const caregiver = await Caregiver.findOne({ user: req.user._id })
      .populate("user", "email phoneNumber")
      .select("-__v");

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver profile not found" });
    }

    res.json(caregiver);
  } catch (error) {
    res.status(500).json({ message: "Error fetching profile", error: error.message });
  }
};

// Caregiver: Update profile
export const updateCaregiverProfile = async (req: Request, res: Response) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ["certifications", "availability"];
  const isValid = updates.every(update => allowedUpdates.includes(update));

  if (!isValid) {
    return res.status(400).json({ message: "Invalid updates" });
  }

  try {
    const caregiver = await Caregiver.findOne({ user: req.user._id });

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver profile not found" });
    }

    updates.forEach(key => (caregiver[key] = req.body[key]));
    await caregiver.save();
    res.json(caregiver);
  } catch (error) {
    res.status(500).json({ message: "Error updating profile", error: error.message });
  }
};

// Caregiver: Apply for exam
export const applyForExam = async (req: Request, res: Response) => {
  try {
    const caregiver = await Caregiver.findOne({ user: req.user._id });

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
    res.status(500).json({ message: "Error applying for exam", error: error.message });
  }
};

// Caregiver: Get modules
export const getModules = async (req: Request, res: Response) => {
  try {
    const caregiver = await Caregiver.findOne({ user: req.user._id });

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver profile not found" });
    }

    const modules = await Module.find({
      level: caregiver.level,
      isActive: true,
    }).select("-quiz");

    res.json(modules);
  } catch (error) {
    res.status(500).json({ message: "Error fetching modules", error: error.message });
  }
};

// Caregiver: Mark module as completed
export const completeModule = async (req: Request, res: Response) => {
  try {
    const caregiver = await Caregiver.findOne({ user: req.user._id });

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver profile not found" });
    }

    const module = await Module.findById(req.params.moduleId);
    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    const isCompleted = caregiver.completedModules.some(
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
    res.status(500).json({ message: "Error completing module", error: error.message });
  }
};
