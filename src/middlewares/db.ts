import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { connectDB } from "../config/db";

export const ensureDbConnection = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1 = connected
    if (mongoose.connection.readyState === 1) {
      return next();
    }
    
    // 2 = connecting. Wait for the active connection to resolve
    if (mongoose.connection.readyState === 2) {
      await new Promise((resolve) => {
        mongoose.connection.once("connected", resolve);
        mongoose.connection.once("error", resolve);
      });
      return next();
    }

    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
};
