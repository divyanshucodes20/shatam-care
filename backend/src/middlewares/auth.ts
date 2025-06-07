import { Request, Response, NextFunction } from "express";
import { User } from "../models/user.js";
import ErrorHandler from "../utils/utility-class.js";
import { TryCatch } from "./error.js";
import jwt from "jsonwebtoken";
import { Caregiver } from "../models/caregiver.js";
import { CareSeeker } from "../models/careseeker.js";
import { verifyToken } from '../services/jwtService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware to make sure only admin is allowed
export const adminOnly = TryCatch(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ErrorHandler("Please login first", 401));
  }

  if (req.user.role !== "admin") {
    return next(new ErrorHandler("You are not an admin to access this", 403));
  }

  next();
});

// Middleware to ensure the user has a caregiver profile
export const caregiverOnly = TryCatch(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ErrorHandler("Please login first", 401));
  }

  const caregiver = await Caregiver.findOne({ user: req.user?._id });

  if (!caregiver) {
    return next(new ErrorHandler("Access denied: caregiver profile not found", 403));
  }

  // Attach caregiver to request for reuse in controller
  req.caregiver = caregiver;
  next();
});

// Middleware to ensure the user has a care seeker profile
export const careseekerOnly = TryCatch(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ErrorHandler("Please login first", 401));
  }

  const careSeeker = await CareSeeker.findOne({ user: req.user?._id });

  if (!careSeeker) {
    return next(new ErrorHandler("Access denied: care seeker profile not found", 403));
  }

  // Attach careSeeker to request for reuse in controller
  req.careSeeker = careSeeker;
  next();
});

// Main authentication middleware
export const authenticate = TryCatch(async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new ErrorHandler('No token provided', 401);
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new ErrorHandler('No token provided', 401);
  }

  try {
    const { userId } = verifyToken(token);
    const user = await User.findById(userId);
    if (!user) {
      throw new ErrorHandler('User not found', 404);
    }

    req.user = user;

    if (user.role === 'caregiver') {
      const caregiver = await Caregiver.findOne({ user: req.user?._id });
      if (!caregiver) {
        throw new ErrorHandler('Caregiver profile not found', 404);
      }
      req.caregiver = caregiver;
    } else if (user.role === 'careseeker') {
      const careSeeker = await CareSeeker.findOne({ user: req.user?._id });
      if (!careSeeker) {
        throw new ErrorHandler('Care seeker profile not found', 404);
      }
      req.careSeeker = careSeeker;
    }

    next();
  } catch (error) {
    throw new ErrorHandler('Invalid token', 401);
  }
});
