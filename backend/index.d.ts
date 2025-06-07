import { CaregiverDocument } from "./src/models/caregiver.js";
import { UserDocument } from "./src/models/user.js";

declare global {
  namespace Express {
    interface Request {
      caregiver?: CaregiverDocument;
      user?: UserDocument;
    }
  }
}
