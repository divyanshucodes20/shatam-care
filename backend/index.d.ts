import { CaregiverDocument } from "../../models/caregiver.js";
import { AdminDocument } from "../../models/admin.js";
import { CaretakerDocument } from "../../models/caretaker.js";

declare global {
  namespace Express {
    interface Request {
      caregiver?: CaregiverDocument;
      admin?: AdminDocument;
      caretaker?: CaretakerDocument;
      user?: {
        _id: string;
        role: string;
        [key: string]: any;
      };
    }
  }
}
