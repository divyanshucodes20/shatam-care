import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import Caregiver from "../models/caregiver.js";
import CareSeeker from "../models/careseeker.js";

// Register new user
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { email, password, phoneNumber, role } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNumber }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User with this email or phone number already exists",
      });
    }

    const user = new User({ email, password, phoneNumber, role });
    await user.save();

    if (role === "caregiver") {
      const caregiver = new Caregiver({ user: user._id });
      await caregiver.save();
    } else if (role === "careseeker") {
      const careSeeker = new CareSeeker({ user: user._id });
      await careSeeker.save();
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, {
      expiresIn: "7d",
    });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Error registering user", error: error.message });
  }
};

// Login user
export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, {
      expiresIn: "7d",
    });

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: "Error logging in", error: error.message });
  }
};

// Get current user
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching user", error: error.message });
  }
};
