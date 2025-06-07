import mongoose, { Schema, Document, Types } from "mongoose";

export interface Attachment {
  name: string;
  url: string;
  type: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  points: number;
}

export interface ModuleDocument extends Document {
  title: string;
  description: string;
  content: string;
  level: 'learner' | 'level1' | 'level2' | 'level3' | 'level4' | 'level5';
  duration: number; // in minutes
  attachments: Attachment[];
  quiz: QuizQuestion[];
  isActive: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AttachmentSchema = new Schema<Attachment>(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const QuizQuestionSchema = new Schema<QuizQuestion>(
  {
    question: { type: String, required: true, trim: true },
    options: [{ type: String, required: true }],
    correctAnswer: { type: Number, required: true },
    points: { type: Number, required: true },
  },
  { _id: false }
);

const ModuleSchema = new Schema<ModuleDocument>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
    },
    level: {
      type: String,
      enum: ['learner', 'level1', 'level2', 'level3', 'level4', 'level5'],
      required: [true, "Level is required"],
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
    },
    attachments: [AttachmentSchema],
    quiz: [QuizQuestionSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: 'ObjectId',
      ref: 'User',
      required: [true, "CreatedBy (User) is required"],
    } as any,
  },
  { timestamps: true }
);

export const Module = mongoose.model<ModuleDocument>("Module", ModuleSchema);