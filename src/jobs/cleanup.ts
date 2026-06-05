import cron from "node-cron";
import { Notification } from "../modules/notifications/model";
import { logger } from "../utils/logger";

export const startCleanupScheduler = (): void => {
  // Cron Schedule: Runs every Sunday at 3:00 AM (0 3 * * 0)
  cron.schedule("0 3 * * 0", async () => {
    logger.info("Initializing Weekly Database Cleanup Job...");
    
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Soft delete read notifications older than 30 days by archiving them
      const result = await Notification.updateMany(
        {
          isRead: true,
          createdAt: { $lte: thirtyDaysAgo }
        },
        { $set: { isArchived: true } }
      );

      logger.info(`Successfully archived ${result.modifiedCount} read notifications older than 30 days.`);
    } catch (error) {
      logger.error("Failed to run cleanup scheduler: %O", error);
    }
  });
};
