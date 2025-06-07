import mongoose, { Schema, Document } from 'mongoose';

export interface UserDocument extends Document {
  email: string;
  phoneNumber: string;
  role: 'caregiver' | 'careseeker' | 'admin';
  isPhoneVerified: boolean;
  gender: 'Male' | 'Female';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>(
  {
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      trim: true, 
      lowercase: true 
    },
    phoneNumber: { 
      type: String, 
      required: true, 
      unique: true, 
      index: true 
    },
    role: { 
      type: String, 
      enum: ['caregiver', 'careseeker', 'admin'], 
      required: true 
    },
    isPhoneVerified: { 
      type: Boolean, 
      default: false 
    },
    gender: { 
      type: String, 
      enum: ['Male', 'Female'], 
      required: true 
    }
  },
  { timestamps: true }
);

// Prevent model overwrite in development
export const User = 
  mongoose.models.User || 
  mongoose.model<UserDocument>('User', UserSchema);
