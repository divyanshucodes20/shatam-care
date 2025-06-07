import dotenv from 'dotenv';
import ErrorHandler from '../utils/utility-class.js';

// Load environment variables
dotenv.config();

// Twilio Configuration
export const accountSid = process.env.TWILIO_ACCOUNT_SID;
export const authToken = process.env.TWILIO_AUTH_TOKEN;
export const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

// Validate Twilio Configuration
if (!accountSid || !authToken || !twilioPhone) {
  throw new ErrorHandler('Twilio credentials are not properly configured. Please check your .env file.', 500);
} 