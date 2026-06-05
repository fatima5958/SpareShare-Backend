import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";
import { ENV } from "../config/env";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  // Development vs Production error logging
  if (ENV.NODE_ENV === "development") {
    logger.error("Error details: %O", err);
    
    // Zod parsing exception formatting
    if (err.name === "ZodError") {
      return res.status(400).json({
        status: "fail",
        message: "Validation failed",
        errors: err.errors,
      });
    }

    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      stack: err.stack,
      error: err,
    });
  } else {
    // Production Mode: Limit stack details
    logger.error("API error occured: %s", err.message);

    // Mongoose duplicate key
    if (err.code === 11000) {
      return res.status(400).json({
        status: "fail",
        message: `${Object.keys(err.keyValue).join(", ")} already exists.`,
      });
    }

    // Mongoose cast error
    if (err.name === "CastError") {
      return res.status(400).json({
        status: "fail",
        message: `Invalid format for field: ${err.path}`,
      });
    }

    // Zod Validation Errors
    if (err.name === "ZodError") {
      return res.status(400).json({
        status: "fail",
        message: "Invalid input payload details",
        errors: err.errors.map((e: any) => ({
          field: e.path.join("."),
          message: e.message,
        })),
      });
    }

    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
      });
    } else {
      return res.status(500).json({
        status: "error",
        message: "Something went wrong internally",
      });
    }
  }
};
