import { CaregiverDocument } from "./src/models/caregiver.js";
import { UserDocument } from "./src/models/user.js";
import { CareSeekerDocument } from "./src/models/careseeker.js";

declare global {
  namespace Express {
    interface Request {
      caregiver?: CaregiverDocument;
      user?: UserDocument;
      careSeeker?: CareSeekerDocument;
    }
  }
}
