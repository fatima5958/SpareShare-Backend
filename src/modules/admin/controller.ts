import { Request, Response, NextFunction } from "express";
import { User } from "../users/model";
import { Item } from "../items/model";
import { Request as DonationRequest } from "../requests/model";
import { Report } from "../reports/model";
import { AuditLog } from "./saved-listings-and-audit";

export const getDashboardStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const totalContributors = await User.countDocuments({ role: "contributor" });
    const totalReceivers = await User.countDocuments({ role: "receiver" });
    
    const totalItems = await Item.countDocuments();
    const activeListings = await Item.countDocuments({ availabilityStatus: "available" });
    const completedDonations = await DonationRequest.countDocuments({ status: "completed" });
    const pendingRequests = await DonationRequest.countDocuments({ status: "pending" });
    const reports = await Report.countDocuments({ status: "pending" });

    // Category Distribution Aggregation for Dynamic Charts
    const categoryDistribution = await Item.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $project: { category: "$_id", count: 1, _id: 0 } },
    ]);

    // Active Cities Aggregation
    const cityDistribution = await User.aggregate([
      { $match: { city: { $ne: "" } } },
      { $group: { _id: "$city", count: { $sum: 1 } } },
      { $project: { city: "$_id", count: 1, _id: 0 } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved dashboard aggregated statistics",
      data: {
        totalUsers,
        totalContributors,
        totalReceivers,
        totalItems,
        activeListings,
        completedDonations,
        pendingRequests,
        reports,
        analytics: {
          categoryDistribution,
          cityDistribution
        }
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const logs = await AuditLog.find()
      .populate("userId", "fullName email role")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved platform audit logs",
      data: { logs },
    });
  } catch (error) {
    next(error);
  }
};
