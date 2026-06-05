import dns from "dns";
import mongoose from "mongoose";
import { ENV } from "./env";
import { logger } from "../utils/logger";

export const connectDB = async (): Promise<void> => {
  try {
    // Ensure Node can resolve MongoDB SRV records in environments with restricted DNS.
    dns.setServers(["8.8.8.8", "1.1.1.1"]);

    mongoose.connection.on("connecting", () => {
      logger.info("Connecting to MongoDB Database...");
    });

    mongoose.connection.on("connected", () => {
      logger.info("Successfully connected to MongoDB Database.");
    });

    mongoose.connection.on("error", (error) => {
      logger.error("MongoDB Connection Error: %O", error);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB connection was disconnected.");
    });

    const isDev = ENV.NODE_ENV === "development";
    mongoose.set("bufferCommands", false);
    mongoose.set("autoIndex", isDev);

    await mongoose.connect(ENV.MONGODB_URI, {
      family: 4,
      serverSelectionTimeoutMS: 5000,
      bufferCommands: false,
      autoIndex: isDev,
    } as mongoose.ConnectOptions);
  } catch (error) {
    logger.error("Failed to connect to MongoDB: %O", error);
    throw error;
  }
};
