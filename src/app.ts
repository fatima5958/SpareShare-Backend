import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
// import xssClean from "xss-clean"; // Using inline sanitizers or custom sanitizer to avoid types issues

import authRouter from "./modules/auth/routes";
import usersRouter from "./modules/users/routes";
import itemsRouter from "./modules/items/routes";
import requestsRouter from "./modules/requests/routes";
import messagesRouter from "./modules/messages/routes";
import notificationsRouter from "./modules/notifications/routes";
import reportsRouter from "./modules/reports/routes";
import ratingsRouter from "./modules/ratings/routes";
import adminRouter from "./modules/admin/routes";

import { errorHandler } from "./middlewares/error";
import { NotFoundError } from "./utils/errors";
import { ensureDbConnection } from "./middlewares/db";

const app = express();

// Enable trust proxy for Vercel/reverse-proxy rate limiting
app.set("trust proxy", 1);

// Mount database connection middleware globally (critical for Vercel serverless environment)
app.use(ensureDbConnection);

// 1. Basic security headers and CORS
app.use(helmet());

const allowedOrigins = [
  "http://localhost:3000",
  process.env.CLIENT_URL
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      
      // Check if the origin matches our allowed list or matches localhost/production domain
      if (allowedOrigins.includes(origin) || origin.endsWith(".vercel.app")) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);

// 2. Parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// 3. Logger API calls
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// 4. Rate Limiting protection to prevent brute force attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === "development" ? 10000 : 100, // Higher limit in dev to prevent E2E/QA blockers
  message: "Too many requests from this IP. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    res.status(options.statusCode).json({
      success: false,
      message: options.message,
      data: null,
    });
  },
});
app.use("/api", limiter);

// 5. Mount Module Routes
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/items", itemsRouter);
app.use("/api/requests", requestsRouter);
app.use("/api/messages", messagesRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/ratings", ratingsRouter);
app.use("/api/admin", adminRouter);

// Root Welcome Endpoint
app.get(["/", "/api"], (req, res) => {
  return res.status(200).json({
    status: "success",
    message: "Welcome to the SpareShare REST API Service",
    version: "1.0.0",
    seeding: "Seeding complete. Use contributor@goldenharvest.org / receiver@hopefoundation.org with password123 to log in.",
  });
});

// Temporary Database Connection Test Endpoint
app.get("/api/test-db", async (req, res) => {
  const mongoose = require("mongoose");
  const { ENV } = require("./config/env");
  
  // Obfuscate database password in URI for security
  const obfuscatedUri = (ENV.MONGODB_URI || "")
    .replace(/:([^@]+)@/, ":******@");

  try {
    const state = mongoose.connection.readyState;
    
    // Attempt to query the database to verify if queries actually work (not just connection handshake)
    let queryTest = "Not executed";
    if (state === 1) {
      const collections = await mongoose.connection.db.listCollections().toArray();
      queryTest = `Success. Found ${collections.length} collections.`;
    }

    return res.status(200).json({
      success: true,
      message: "Database connection check completed",
      readyState: state,
      queryTest: queryTest,
      obfuscatedUri: obfuscatedUri,
      vercelCommitSha: process.env.VERCEL_GIT_COMMIT_SHA || "Not available",
      vercelCommitMessage: process.env.VERCEL_GIT_COMMIT_MESSAGE || "Not available",
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Failed database connection check",
      readyState: mongoose.connection.readyState,
      obfuscatedUri: obfuscatedUri,
      vercelCommitSha: process.env.VERCEL_GIT_COMMIT_SHA || "Not available",
      vercelCommitMessage: process.env.VERCEL_GIT_COMMIT_MESSAGE || "Not available",
      errorName: error.name,
      errorMessage: error.message,
    });
  }
});

// Fallback Route Handler
app.all("*", (req, res, next) => {
  return next(new NotFoundError(`Cannot resolve request path: ${req.originalUrl}`));
});

// Central Error Interceptor Middleware
app.use(errorHandler);

export default app;
