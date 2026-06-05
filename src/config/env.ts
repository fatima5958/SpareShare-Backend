import dotenv from "dotenv";
import path from "path";
import { z } from "zod";

// Load environment file
dotenv.config({ path: path.join(__dirname, "../../.env") });

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.string().transform((val) => parseInt(val, 10)).default("5000"),
  MONGODB_URI: z.string({
    required_error: "MONGODB_URI environment variable is required",
  }).refine(
    (val) => val.startsWith("mongodb://") || val.startsWith("mongodb+srv://"),
    "Invalid MongoDB Connection URI. Must start with 'mongodb://' or 'mongodb+srv://'"
  ),
  JWT_SECRET: z.string({
    required_error: "JWT_SECRET is required to secure Access Sessions",
  }).min(16, "JWT_SECRET should be a secure key with at least 16 characters"),
  JWT_REFRESH_SECRET: z.string({
    required_error: "JWT_REFRESH_SECRET is required to secure Refresh Sessions",
  }).min(16, "JWT_REFRESH_SECRET should be a secure key with at least 16 characters"),
  
  // Storage (Optional - defaults to empty)
  CLOUDINARY_NAME: z.string().default(""),
  CLOUDINARY_API_KEY: z.string().default(""),
  CLOUDINARY_API_SECRET: z.string().default(""),
  
  // APIs & Keys
  GOOGLE_MAPS_API_KEY: z.string().default(""),
  FIREBASE_SERVER_KEY: z.string().default(""),
  
  // Global configurations
  SUPPORT_EMAIL: z.string().default("support@sharespare.org"),
  CLIENT_URL: z.string().default("http://localhost:3000"),
  
  // Email Configuration
  EMAIL_HOST: z.string().default(""),
  EMAIL_PORT: z.string().default("587"),
  EMAIL_USER: z.string().default(""),
  EMAIL_PASS: z.string().default(""),
  EMAIL_FROM: z.string().default(""),
});

// Enforce parsing on startup
const parseEnv = () => {
  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    console.error("===============================================");
    console.error(" FATAL: SYSTEM STARTUP ENVIRONMENT ERROR ");
    console.error("===============================================");
    result.error.errors.forEach((err) => {
      console.error(`- Field "${err.path.join(".")}": ${err.message}`);
    });
    console.error("===============================================");
    process.exit(1);
  }

  return result.data;
};

const parsedConfig = parseEnv();

export const ENV = {
  NODE_ENV: parsedConfig.NODE_ENV,
  PORT: parsedConfig.PORT,
  MONGODB_URI: parsedConfig.MONGODB_URI,
  JWT_SECRET: parsedConfig.JWT_SECRET,
  JWT_REFRESH_SECRET: parsedConfig.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRY: "15m",
  JWT_REFRESH_EXPIRY: "7d",
  CLOUDINARY_NAME: parsedConfig.CLOUDINARY_NAME,
  CLOUDINARY_API_KEY: parsedConfig.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: parsedConfig.CLOUDINARY_API_SECRET,
  GOOGLE_MAPS_API_KEY: parsedConfig.GOOGLE_MAPS_API_KEY,
  FIREBASE_SERVER_KEY: parsedConfig.FIREBASE_SERVER_KEY,
  SUPPORT_EMAIL: parsedConfig.SUPPORT_EMAIL,
  CLIENT_URL: parsedConfig.CLIENT_URL,
  EMAIL_HOST: parsedConfig.EMAIL_HOST,
  EMAIL_PORT: parsedConfig.EMAIL_PORT,
  EMAIL_USER: parsedConfig.EMAIL_USER,
  EMAIL_PASS: parsedConfig.EMAIL_PASS,
  EMAIL_FROM: parsedConfig.EMAIL_FROM,
};
