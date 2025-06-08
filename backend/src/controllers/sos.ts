import { Request, Response } from "express";
import { TryCatch } from "../middlewares/error.js";
import { CareSeeker } from "../models/careseeker.js";
import ErrorHandler from "../utils/utility-class.js";
import { Twilioclient } from "../app.js";

export const triggerSOS = TryCatch(async (req: Request, res: Response) => {

  // Call the admin
  const call = await Twilioclient.calls.create({
    twiml: `<Response><Say voice="alice">Emergency Alert! Someone has triggered an S O S alert. Immediate assistance required.</Say></Response>`,
    to: process.env.ADMIN_PHONE_NUMBER!,
    from: process.env.TWILIO_PHONE_NUMBER!,
  });

  res.status(200).json({
    success: true,
    message: "SOS triggered and admin called successfully.",
    callSid: call.sid,
  });
});