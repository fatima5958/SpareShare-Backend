import cron from "node-cron";
import { Item } from "../modules/items/model";
import { Request as DonationRequest } from "../modules/requests/model";
import { createNotification } from "../modules/notifications/service";
import { logger } from "../utils/logger";

export const startExpiryMonitor = (): void => {
  // Cron Schedule: Runs every day at 12:00 AM midnight (0 0 * * *)
  cron.schedule("0 0 * * *", async () => {
    logger.info("Initializing Daily Food Expiry Cron Scanner Job...");
    
    try {
      const now = new Date();
      const twentyFourHoursLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Find available food items that are expired or expiring within 24 hours
      const expiringItems = await Item.find({
        category: "food",
        availabilityStatus: { $in: ["available", "pending"] },
        expiryDate: { $lte: twentyFourHoursLater }
      });

      logger.info(`Found ${expiringItems.length} food items expiring within 24 hours.`);

      for (const item of expiringItems) {
        const isAlreadyExpired = item.expiryDate && item.expiryDate <= now;
        
        if (isAlreadyExpired) {
          item.availabilityStatus = "expired";
          await item.save();

          logger.info(`Marked item ID: ${item.id} ("${item.title}") as EXPIRED.`);

          // Notify contributor
          await createNotification({
            userId: item.contributorId,
            title: "Donation Listing Expired",
            body: `Your food donation: "${item.title}" has reached its expiry date and is removed from the public feed.`,
            type: "ItemExpiry",
            referenceId: item.id,
          });
        } else {
          // Warning state: expiring soon (within 24 hours)
          await createNotification({
            userId: item.contributorId,
            title: "Listing Expiring Soon!",
            body: `Your food donation: "${item.title}" is expiring in less than 24 hours. Please coordinate quick pickups.`,
            type: "ItemExpiry",
            referenceId: item.id,
          });

          // Warn any receivers who submitted pending requests
          const pendingRequests = await DonationRequest.find({
            itemId: item.id,
            status: "pending"
          });

          for (const req of pendingRequests) {
            await createNotification({
              userId: req.receiverId,
              title: "Requested Item Expiring Soon!",
              body: `The food listing "${item.title}" you requested is expiring in less than 24 hours.`,
              type: "ItemExpiry",
              referenceId: req.id,
            });
          }
        }
      }
      
      logger.info("Food Expiry Scan complete.");
    } catch (error) {
      logger.error("Failed to execute Food Expiry monitor scan: %O", error);
    }
  });
};
