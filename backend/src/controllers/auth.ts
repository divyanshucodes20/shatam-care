import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.js";
import { Caregiver } from "../models/caregiver.js";
import { CareSeeker } from "../models/careseeker.js";
import { OTP } from '../models/otp.js';
import { createAndSendOTP, verifyOTP } from '../services/otpService.js';
import { generateToken } from '../services/jwtService.js';
import ErrorHandler from '../utils/utility-class.js';
import { TryCatch } from '../middlewares/error.js';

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
    const user = await User.findById(req.user?._id).select("-password");
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching user", error: error.message });
  }
};

// Register user
export const register = TryCatch(async (req: Request, res: Response) => {
  const { email, phoneNumber, role, gender } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({
    $or: [{ email }, { phoneNumber }]
  });

  if (existingUser) {
    throw new ErrorHandler('User already exists', 400);
  }

  // Create user
  const user = await User.create({
    email,
    phoneNumber,
    role,
    gender
  });

  // Generate and send OTP
  const otpSent = await createAndSendOTP(phoneNumber);
  if (!otpSent) {
    throw new ErrorHandler('Failed to send OTP', 500);
  }

  res.status(201).json({
    success: true,
    message: 'OTP sent successfully',
    user: {
      _id: user._id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role
    }
  });
});

// Verify OTP and complete registration
export const verifyOTPAndRegister = TryCatch(async (req: Request, res: Response) => {
  const { phoneNumber, otp, name, dateOfBirth, address } = req.body;

  // Verify OTP
  const isValid = await verifyOTP(phoneNumber, otp);
  if (!isValid) {
    throw new ErrorHandler('Invalid OTP', 400);
  }

  // Get user
  const user = await User.findOne({ phoneNumber });
  if (!user) {
    throw new ErrorHandler('User not found', 404);
  }

  // Update user
  user.isPhoneVerified = true;
  await user.save();

  // Create role-specific profile
  if (user.role === 'caregiver') {
    await Caregiver.create({
      user: user._id,
      name,
      dateOfBirth,
      address
    });
  } else if (user.role === 'careseeker') {
    await CareSeeker.create({
      user: user._id,
      name,
      dateOfBirth,
      address
    });
  }

  // Generate token
  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Registration completed successfully',
    token
  });
});

// Login
export const login = TryCatch(async (req: Request, res: Response) => {
  const { phoneNumber } = req.body;

  // Check if user exists
  const user = await User.findOne({ phoneNumber });
  if (!user) {
    throw new ErrorHandler('User not found', 404);
  }

  // Generate and send OTP
  const otpSent = await createAndSendOTP(phoneNumber);
  if (!otpSent) {
    throw new ErrorHandler('Failed to send OTP', 500);
  }

  res.status(200).json({
    success: true,
    message: 'OTP sent successfully'
  });
});

// Verify OTP and login
export const verifyOTPAndLogin = TryCatch(async (req: Request, res: Response) => {
  const { phoneNumber, otp } = req.body;

  // Verify OTP
  const isValid = await verifyOTP(phoneNumber, otp);
  if (!isValid) {
    throw new ErrorHandler('Invalid OTP', 400);
  }

  // Get user
  const user = await User.findOne({ phoneNumber });
  if (!user) {
    throw new ErrorHandler('User not found', 404);
  }

  // Generate token
  const token = generateToken(user._id);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    token
  });
});

// Get my profile
export const getMyProfile = TryCatch(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ErrorHandler('User not authenticated', 401);
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ErrorHandler('User not found', 404);
  }

  let profile;
  if (user.role === 'caregiver') {
    profile = await Caregiver.findOne({ user: user._id });
  } else if (user.role === 'careseeker') {
    profile = await CareSeeker.findOne({ user: user._id });
  }

  res.status(200).json({
    success: true,
    user: {
      _id: user._id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      isPhoneVerified: user.isPhoneVerified,
      gender: user.gender
    },
    profile
  });
});

// Update profile
export const updateProfile = TryCatch(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ErrorHandler('User not authenticated', 401);
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ErrorHandler('User not found', 404);
  }

  const updates = Object.keys(req.body);
  const allowedUpdates = ['name', 'dateOfBirth', 'address'];
  const isValid = updates.every(update => allowedUpdates.includes(update));

  if (!isValid) {
    throw new ErrorHandler('Invalid update fields', 400);
  }

  let profile;
  if (user.role === 'caregiver') {
    profile = await Caregiver.findOne({ user: user._id });
  } else if (user.role === 'careseeker') {
    profile = await CareSeeker.findOne({ user: user._id });
  }

  if (!profile) {
    throw new ErrorHandler('Profile not found', 404);
  }

  updates.forEach(update => {
    profile[update] = req.body[update];
  });

  await profile.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    profile
  });
});
