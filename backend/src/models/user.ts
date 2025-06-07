import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface UserDocument extends Document {
  email: string;
  password: string;
  phoneNumber: string;
  role: 'caregiver' | 'careseeker' | 'admin';
  isVerified: boolean;
  gender: 'Male' | 'Female';
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    phoneNumber: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ['caregiver', 'careseeker', 'admin'], required: true },
    isVerified: { type: Boolean, default: false },
    gender: { type: String, enum: ['Male', 'Female'], required: true }
  },
  { timestamps: true }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Prevent model overwrite in development
export const User = 
  mongoose.models.User || 
  mongoose.model<UserDocument>('User', UserSchema);
