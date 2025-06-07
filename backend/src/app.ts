import express from "express";
import { connectDB, connectRedis } from "./utils/features.js";
import { errorMiddleware } from "./middlewares/error.js";
import { config } from "dotenv";
import morgan from "morgan";
import Stripe from "stripe";
import cors from "cors";
import { v2 as cloudinary } from "cloudinary";
import { Resend } from 'resend';
import contactRoutes from "./routes/contact.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import caregiverRoutes from "./routes/caregiver.js";
import careseekerRouters from "./routes/careseeker.js";
import feedbackRoutes from "./routes/feedback.js";
import jobRoutes from "./routes/job.js";

config({
  path: "./.env",
});

const port = process.env.PORT || 4000;
const mongoURI = process.env.MONGO_URI || "";
const stripeKey = process.env.STRIPE_KEY || "";
const redisURI = process.env.REDIS_URI || "";
const clientURL = process.env.CLIENT_URL || "";

connectDB(mongoURI);
export const redis = connectRedis(redisURI);

export const resend = new Resend(process.env.RESEND_KEY);

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

export const stripe = new Stripe(stripeKey);

const app = express();

app.use(express.json());
app.use(morgan("dev"));
app.use(
  cors({
    origin: [clientURL],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.send("API Working with /api/v1");
});


// Using Routes

app.use("/api/v1/contact", contactRoutes);
app.use("/api/v1/admin",adminRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/caregiver", caregiverRoutes);
app.use("/api/v1/careseeker", careseekerRouters);
app.use("/api/v1/feedback", feedbackRoutes);
app.use("/api/v1/job", jobRoutes);



app.use("/uploads", express.static("uploads"));
app.use(errorMiddleware);

app.listen(port, () => {
  console.log(`Express is working on http://localhost:${port}`);
});
