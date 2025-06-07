import mongoose, { Schema, Document } from 'mongoose';

export interface OTPDocument extends Document {
  phoneNumber: string;
  otp: string;
  createdAt: Date;
  expiresAt: Date;
  isVerified: boolean;
}

const OTPSchema = new Schema<OTPDocument>({
  phoneNumber: {
    type: String,
    required: true,
    trim: true
  },
  otp: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true
  },
  isVerified: {
    type: Boolean,
    default: false
  }
});

// Index for automatic deletion of expired OTPs
OTPSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OTP = mongoose.models.OTP || mongoose.model<OTPDocument>('OTP', OTPSchema); 