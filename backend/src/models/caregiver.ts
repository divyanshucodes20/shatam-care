import mongoose, { Schema, Document} from 'mongoose';

export interface Availability {
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
}

export interface CompletedModule {
  moduleId: mongoose.Types.ObjectId;
  completedAt: Date;
}

export interface ExamStatus {
  hasPassed: boolean;
  lastExamDate?: Date;
}

export interface CaregiverDocument extends Document {
  user: mongoose.Types.ObjectId;
  level: 'learner' | 'level1' | 'level2' | 'level3' | 'level4' | 'level5';
  certifications: string[];
  experience: number;
  completedJobs: number;
  examStatus: ExamStatus;
  completedModules: CompletedModule[];
  availability: Availability[];
  rating: number;
  totalRatings: number;
  createdAt: Date;
  updatedAt: Date;
}

const CaregiverSchema = new Schema<CaregiverDocument>(
  {
    user: {
      type: Schema.Types.ObjectId as any, // Type assertion to fix TypeScript error
      ref: 'User',
      required: true,
    },
    level: {
      type: String,
      enum: ['learner', 'level1', 'level2', 'level3', 'level4', 'level5'],
      default: 'learner',
    },
    certifications: [
      {
        type: String,
      },
    ],
    experience: {
      type: Number,
      default: 0,
      min: 0, // Added validation
    },
    completedJobs: {
      type: Number,
      default: 0,
      min: 0, // Added validation
    },
    examStatus: {
      hasPassed: {
        type: Boolean,
        default: false,
      },
      lastExamDate: {
        type: Date,
      },
    },
    completedModules: [
      {
        moduleId: {
          type: Schema.Types.ObjectId as any, // Type assertion to fix TypeScript error
          ref: 'Module',
          required: true, // Added required since it's not optional in interface
        },
        completedAt: {
          type: Date, // Fixed: was missing 'type' property
          required: true, // Added required since it's not optional in interface
        },
      },
    ],
    // Fixed: Direct array definition without wrapping type
    availability: [
      {
        day: {
          type: String,
          enum: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
          ],
          required: true, // Added since day is required in interface
        },
        startTime: {
          type: String, // Added proper structure
          required: true,
        },
        endTime: {
          type: String, // Added proper structure
          required: true,
        },
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0, // Added validation
      max: 5, // Added validation (assuming 5-star rating)
    },
    totalRatings: {
      type: Number,
      default: 0,
      min: 0, // Added validation
    },
  },
  {
    timestamps: true,
  }
);

// Add useful indexes for common queries
CaregiverSchema.index({ user: 1 });
CaregiverSchema.index({ level: 1 });
CaregiverSchema.index({ rating: -1 });
CaregiverSchema.index({ 'availability.day': 1 });

// Prevent model overwrite in development
export const Caregiver =
  mongoose.models.Caregiver ||
  mongoose.model<CaregiverDocument>('Caregiver', CaregiverSchema);