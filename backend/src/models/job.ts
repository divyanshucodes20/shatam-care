import mongoose, { Schema, Document, Types } from 'mongoose';

export interface JobDocument extends Document {
  careSeeker: Types.ObjectId;
  caregiver?: Types.ObjectId;
  status: string;
  startDate: Date;
  endDate: Date;
  schedule: {
    day: string;
    startTime: string;
    endTime: string;
  }[];
  requirements: {
    level: string;
    specialSkills: string[];
    certifications: string[];
  };
  description: string;
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  compensation: number;
  feedback: {
    careSeekerToCaregiver?: {
      rating: number;
      comment: string;
      date: Date;
    };
    caregiverToCareSeeker?: {
      rating: number;
      comment: string;
      date: Date;
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<JobDocument>(
  {
    careSeeker: { 
      type: Schema.Types.ObjectId as any, // Type assertion to fix TypeScript error
      ref: 'CareSeeker', 
      required: true 
    },
    caregiver: { 
      type: Schema.Types.ObjectId as any, // Type assertion to fix TypeScript error
      ref: 'Caregiver' 
    },
    status: {
      type: String,
      enum: ['open', 'assigned', 'in-progress', 'completed', 'cancelled'],
      default: 'open'
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    schedule: [{
      day: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: true // Added since it's not optional in interface
      },
      startTime: {
        type: String,
        required: true // Added since it's not optional in interface
      },
      endTime: {
        type: String,
        required: true // Added since it's not optional in interface
      }
    }],
    requirements: {
      level: {
        type: String,
        enum: ['level1', 'level2', 'level3', 'level4', 'level5'],
        required: true
      },
      specialSkills: {
        type: [String],
        default: [] // Added default empty array
      },
      certifications: {
        type: [String],
        default: [] // Added default empty array
      }
    },
    description: { type: String, required: true },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function(v: number[]) {
            return v.length === 2 && 
                   v[0] >= -180 && v[0] <= 180 && // longitude validation
                   v[1] >= -90 && v[1] <= 90;     // latitude validation
          },
          message: 'Coordinates must be valid [longitude, latitude] values'
        }
      }
    },
    compensation: { 
      type: Number, 
      required: true,
      min: 0 // Added validation to ensure positive compensation
    },
    feedback: {
      careSeekerToCaregiver: {
        rating: {
          type: Number,
          min: 1,
          max: 5 // Assuming 5-star rating system
        },
        comment: {
          type: String
        },
        date: {
          type: Date
        }
      },
      caregiverToCareSeeker: {
        rating: {
          type: Number,
          min: 1,
          max: 5 // Assuming 5-star rating system
        },
        comment: {
          type: String
        },
        date: {
          type: Date
        }
      }
    }
  },
  { timestamps: true }
);

// Create geospatial index for location-based queries
JobSchema.index({ location: '2dsphere' });

// Add indexes for common queries
JobSchema.index({ status: 1 });
JobSchema.index({ careSeeker: 1 });
JobSchema.index({ caregiver: 1 });
JobSchema.index({ startDate: 1 });
JobSchema.index({ 'requirements.level': 1 });

// Prevent model overwrite in development
export const Job = 
  mongoose.models.Job || 
  mongoose.model<JobDocument>('Job', JobSchema);