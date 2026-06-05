import { Request, Response, NextFunction } from "express";
import { Report } from "./model";
import { NotFoundError } from "../../utils/errors";
import { AuditLog } from "../admin/saved-listings-and-audit";

export const createReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { targetUserId, targetItemId, reason, description } = req.body;

    const newReport = await Report.create({
      reportedBy: req.user!.id,
      targetUser: targetUserId || undefined,
      targetItem: targetItemId || undefined,
      reason,
      description: description || "",
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Report submitted successfully. Administrators will review it.",
      data: { report: newReport },
    });
  } catch (error) {
    next(error);
  }
};

export const getReports = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const reports = await Report.find()
      .populate("reportedBy", "fullName email role")
      .populate("targetUser", "fullName email role status")
      .populate("targetItem", "title category availabilityStatus")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Successfully retrieved platform reports roster",
      data: { reports },
    });
  } catch (error) {
    next(error);
  }
};

export const resolveReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status } = req.body; // e.g. "resolved" or "rejected"

    const report = await Report.findById(req.params.id);
    if (!report) {
      return next(new NotFoundError("Report not found."));
    }

    report.status = status || "resolved";
    report.reviewedBy = req.user!.id;
    report.reviewedAt = new Date();
    await report.save();

    await AuditLog.create({
      userId: req.user!.id,
      action: "ADMIN_RESOLVE_REPORT",
      details: `Admin resolved report ID: ${report.id} to status: ${status}`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: `Report status updated to: ${status}`,
      data: { report },
    });
  } catch (error) {
    next(error);
  }
};
