import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { errorMiddleware } from './middlewares/error.js';
import twilio from 'twilio';
import { Redis } from 'ioredis';
import morgan from 'morgan';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/job.js';
import caregiverRoutes from './routes/caregiver.js';
import careSeekerRoutes from './routes/careseeker.js';
import feedbackRoutes from './routes/feedback.js';
import adminRoutes from './routes/admin.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/caregivers', caregiverRoutes);
app.use('/api/careseekers', careSeekerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);

// Error handling middleware
app.use(errorMiddleware);

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI;
console.log(MONGODB_URI);
if (!MONGODB_URI) {
  throw new Error('MongoDB URI is not configured. Please check your .env file.');
}

// Initialize Twilio
export const accountSid = process.env.TWILIO_ACCOUNT_SID!;
export const authToken = process.env.TWILIO_AUTH_TOKEN!;
export const twilioPhone = process.env.TWILIO_PHONE!;
export const Twilioclient = twilio(accountSid, authToken);

// Initialize Redis
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
export const redis = new Redis(REDIS_URL);

redis.on('connect', () => {
  console.log('Connected to Redis');
});

redis.on('error', (err: Error) => {
  console.error('Redis connection error:', err);
});

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
  });

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
