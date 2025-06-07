import { Request, Response } from "express";

import { User } from "../models/user.js";
import { Caregiver } from "../models/caregiver.js";
import { CareSeeker } from "../models/careseeker.js";
import { Module } from "../models/module.js";

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select("-password");
    return res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ message: "Error fetching users" });
  }
};

export const getPendingCaregivers = async (req: Request, res: Response) => {
  try {
    const caregivers = await Caregiver.find({ level: "learner" }).populate("user", "email phoneNumber");
    return res.json(caregivers);
  } catch (error) {
    console.error("Error fetching pending caregivers:", error);
    return res.status(500).json({ message: "Error fetching pending caregivers" });
  }
};

export const approveCaregiver = async (req: Request, res: Response) => {
  try {
    const { approved } = req.body;
    const caregiver = await Caregiver.findById(req.params.caregiverId);

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver not found" });
    }

    if (approved) {
      caregiver.level = "level1";
      const user = await User.findById(caregiver.user);
      if (user) {
        user.isVerified = true;
        await user.save();
      }
    } else {
      await Caregiver.findByIdAndDelete(req.params.caregiverId);
      await User.findByIdAndDelete(caregiver.user);
      return res.json({ message: "Caregiver registration rejected and profile deleted" });
    }

    await caregiver.save();
    return res.json({ message: "Caregiver registration approved" });
  } catch (error) {
    console.error("Error approving caregiver:", error);
    return res.status(500).json({ message: "Error processing caregiver approval" });
  }
};

export const getExamApplications = async (req: Request, res: Response) => {
  try {
    const caregivers = await Caregiver.find({
      "examStatus.hasApplied": true,
      "examStatus.hasPassed": false,
    }).populate("user", "email phoneNumber");

    return res.json(caregivers);
  } catch (error) {
    console.error("Error fetching exam applications:", error);
    return res.status(500).json({ message: "Error fetching exam applications" });
  }
};

export const processExamResult = async (req: Request, res: Response) => {
  try {
    const { passed } = req.body;
    const caregiver = await Caregiver.findById(req.params.caregiverId);

    if (!caregiver) {
      return res.status(404).json({ message: "Caregiver not found" });
    }

    if (!caregiver.examStatus.hasApplied) {
      return res.status(400).json({ message: "No exam application found" });
    }

    caregiver.examStatus.hasPassed = passed;
    caregiver.examStatus.hasApplied = false;
    if (passed) caregiver.level = "level1";

    await caregiver.save();
    return res.json({ message: `Exam ${passed ? "passed" : "failed"}` });
  } catch (error) {
    console.error("Error processing exam result:", error);
    return res.status(500).json({ message: "Error processing exam result" });
  }
};

export const createModule = async (req: Request, res: Response) => {
  try {
    const module = new Module({ ...req.body, createdBy: req.user?._id });
    await module.save();
    return res.status(201).json(module);
  } catch (error) {
    console.error("Error creating module:", error);
    return res.status(500).json({ message: "Error creating module" });
  }
};

export const updateModule = async (req: Request, res: Response) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ["title", "description", "content", "level", "duration", "attachments", "quiz", "isActive"];
  const isValid = updates.every((key) => allowedUpdates.includes(key));

  if (!isValid) {
    return res.status(400).json({ message: "Invalid updates" });
  }

  try {
    const module = await Module.findById(req.params.moduleId);
    if (!module) {
      return res.status(404).json({ message: "Module not found" });
    }

    updates.forEach((key) => {
      (module as any)[key] = req.body[key];
    });

    await module.save();
    return res.json(module);
  } catch (error) {
    console.error("Error updating module:", error);
    return res.status(500).json({ message: "Error updating module" });
  }
};

export const getAllCareSeekers = async (req: Request, res: Response) => {
  try {
    const careSeekers = await CareSeeker.find().populate("user", "email phoneNumber");
    return res.json(careSeekers);
  } catch (error) {
    console.error("Error fetching care seekers:", error);
    return res.status(500).json({ message: "Error fetching care seekers" });
  }
};
