import mongoose, { Schema, Document } from 'mongoose';

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

interface PatientDetails {
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  medicalConditions: string[];
  specialRequirements: string[];
  medications: Medication[];
}

interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface EmergencyContact {
  name: string;
  relationship: string;
  phoneNumber: string;
}

export interface CareSeekerDocument extends Document {
  user: mongoose.Types.ObjectId;
  patientDetails: PatientDetails;
  address: Address;
  emergencyContact: EmergencyContact;
  rating: number;
  totalRatings: number;
  createdAt: Date;
  updatedAt: Date;
}

const CareSeekerSchema = new Schema<CareSeekerDocument>(
  {
    user: {
      type: Schema.Types.ObjectId as any, // Type assertion to fix TypeScript error
      ref: 'User',
      required: true,
    },
    patientDetails: {
      name: { 
        type: String, 
        required: true // Added since it's not optional in interface
      },
      age: { 
        type: Number, 
        required: true // Added since it's not optional in interface
      },
      gender: {
        type: String,
        enum: ['Male', 'Female'],
        required: true, // Added since it's not optional in interface
      },
      medicalConditions: {
        type: [String], // Fixed structure for consistency
        default: [], // Added default empty array
      },
      specialRequirements: {
        type: [String], // Fixed structure for consistency
        default: [], // Added default empty array
      },
      medications: {
        type: [
          {
            name: {
              type: String,
              required: true, // Added since it's required in interface
            },
            dosage: {
              type: String,
              required: true, // Added since it's required in interface
            },
            frequency: {
              type: String,
              required: true, // Added since it's required in interface
            },
          },
        ],
        default: [], // Added default empty array
      },
    },
    address: {
      street: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
      city: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
      state: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
      zipCode: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
      country: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
    },
    emergencyContact: {
      name: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
      relationship: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
      phoneNumber: {
        type: String,
        required: true, // Added since it's not optional in interface
      },
    },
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

// Export the model safely
export const CareSeeker =
  mongoose.models.CareSeeker ||
  mongoose.model<CareSeekerDocument>('CareSeeker', CareSeekerSchema);