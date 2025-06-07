import mongoose, { Schema, Document } from "mongoose";

export interface ContactDocument extends Document {
  name: string;
  number: string;
  subject: string;
  message: string;
  createdAt: Date;
}

const ContactSchema = new Schema<ContactDocument>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    number: {
      type: String,
      required: [true, "Number is required"],
      trim: true,
      validate: {
        validator: function (v: string) {
          return /^\d{10}$/.test(v); // Validate for a 10-digit number
        },
        message: "Number must be a valid 10-digit number",
      },
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
    },
  },
  { timestamps: true }
);

export const Contact = mongoose.model<ContactDocument>("Contact", ContactSchema);
