import { Request, Response, NextFunction } from 'express';
import ErrorHandler from '../utils/utility-class.js';
import { TryCatch } from './error.js';

type Role = 'admin' | 'caregiver' | 'careseeker';

export const authorize = (roles: Role | Role[]) => {
  return TryCatch(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ErrorHandler('User not authenticated', 401);
    }

    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    
    if (!allowedRoles.includes(req.user.role as Role)) {
      throw new ErrorHandler('Not authorized to access this resource', 403);
    }

    next();
  });
}; 