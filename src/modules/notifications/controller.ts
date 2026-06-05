import { Request, Response, NextFunction } from "express";
import { Notification } from "./model";
import { NotFoundError, ForbiddenError } from "../../utils/errors";

export const getNotifications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const notifications = await Notification.find({ userId: req.user!.id, isArchived: { $ne: true } })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Successfully retrieved in-app notifications feed",
      data: { notifications },
    });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return next(new NotFoundError("Notification not found."));
    }

    if (notification.userId.toString() !== req.user!.id) {
      return next(new ForbiddenError("Unauthorized status update."));
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: { notification },
    });
  } catch (error) {
    next(error);
  }
};
export const archiveNotification = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return next(new NotFoundError("Notification not found."));
    }

    if (notification.userId.toString() !== req.user!.id) {
      return next(new ForbiddenError("Unauthorized view action."));
    }

    // Soft delete / Archival instead of permanent deletion!
    notification.set("isArchived", true);
    await notification.save();

    res.status(200).json({
      success: true,
      message: "Notification successfully archived.",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
