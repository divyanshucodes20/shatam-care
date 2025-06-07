import { User } from "../models/user.js";
import ErrorHandler from "../utils/utility-class.js";
import { TryCatch } from "./error.js";
import jwt from "jsonwebtoken";

// Middleware to make sure only admin is allowed
export const adminOnly = TryCatch(async (req, res, next) => {
  const { id } = req.query;

  if (!id) return next(new ErrorHandler("Please login first", 401));

  const user = await User.findById(id);
  if (!user) return next(new ErrorHandler("Please login first", 401));
  if (user.role !== "admin")
    return next(new ErrorHandler("You are not an admin to access this", 403));

  next();
});
import { Request, Response, NextFunction } from "express";
import Caregiver from "../models/caregiver.model.js";

// Middleware to ensure the user has a caregiver profile
export const caregiverOnly = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const caregiver = await Caregiver.findOne({ user: req.user._id });

    if (!caregiver) {
      return res.status(403).json({ message: "Access denied: caregiver profile not found" });
    }

    // Attach caregiver to request for reuse in controller
    req.caregiver = caregiver;

    next();
  } catch (error) {
    res.status(500).json({ message: "Failed to validate caregiver", error: error.message });
  }
};
import CareSeeker from "../models/careseeker.model.js";

export const careseekerOnly = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const careSeeker = await CareSeeker.findOne({ user: req.user._id });

    if (!careSeeker) {
      return res.status(403).json({ message: "Access denied: care seeker profile not found" });
    }

    // Attach careSeeker to request for reuse in controller
    req.careSeeker = careSeeker;

    next();
  } catch (error) {
    res.status(500).json({ message: "Failed to validate care seeker", error: error.message });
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
