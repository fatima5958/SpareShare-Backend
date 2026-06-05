import { Notification } from "./model";
import { logger } from "../../utils/logger";
import { Types } from "mongoose";

export interface INotificationPayload {
  userId: string | Types.ObjectId;
  title: string;
  body: string;
  type: "RequestReceived" | "RequestApproved" | "RequestRejected" | "ItemExpiry" | "ReportCreated" | "MessageReceived";
  referenceId?: string | Types.ObjectId;
}

export const createNotification = async (payload: INotificationPayload): Promise<void> => {
  try {
    const { userId, title, body, type, referenceId } = payload;

    // 1. Persist to MongoDB for in-app feeds
    await Notification.create({
      userId,
      title,
      body,
      type,
      referenceId: referenceId ? new Types.ObjectId(referenceId) : undefined,
    });

    // 2. Dispatch simulated push notifications for local development
    logger.info(`[FCM PUSH DISPATCH] To User ID: ${userId}\nTitle: ${title}\nBody: ${body}\nType: ${type}\n===============================`);
  } catch (error) {
    logger.error("Failed to process dispatch logs: %O", error);
  }
};
