import { UserDocument } from '../../models/user.js';
import { CaregiverDocument } from '../../models/caregiver.js';
import { CareSeekerDocument } from '../../models/careseeker.js';

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
      caregiver?: CaregiverDocument;
      careSeeker?: CareSeekerDocument;
    }
  }
} 