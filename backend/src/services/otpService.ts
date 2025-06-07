import twilio from 'twilio';
import { OTP } from '../models/otp.js';

import { Twilioclient } from '../app.js';

const twilioPhone = '+1 878 225 6842';

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOTP = async (phoneNumber: string, otp: string): Promise<boolean> => {
  try {
    const message = await Twilioclient.messages.create({
      body: `Your OTP code is ${otp}`,
      from: twilioPhone,
      to: phoneNumber
    });
    console.log('OTP sent successfully:', message.sid);
    return true;
  } catch (error) {
    console.error('Failed to send OTP:', error);
    return false;
  }
};

export const createAndSendOTP = async (phoneNumber: string): Promise<boolean> => {
  try {
    // Generate OTP
    const otp = generateOTP();
    
    // Set expiration time (10 minutes from now)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    
    // Save OTP to database
    await OTP.create({
      phoneNumber,
      otp,
      expiresAt
    });
    
    // Send OTP via Twilio
    return await sendOTP(phoneNumber, otp);
  } catch (error) {
    console.error('Error in createAndSendOTP:', error);
    return false;
  }
};

export const verifyOTP = async (phoneNumber: string, otp: string): Promise<boolean> => {
  try {
    const otpRecord = await OTP.findOne({
      phoneNumber,
      otp,
      expiresAt: { $gt: new Date() },
      isVerified: false
    });

    if (!otpRecord) {
      return false;
    }

    // Mark OTP as verified
    otpRecord.isVerified = true;
    await otpRecord.save();

    return true;
  } catch (error) {
    console.error('Error in verifyOTP:', error);
    return false;
  }
}; 