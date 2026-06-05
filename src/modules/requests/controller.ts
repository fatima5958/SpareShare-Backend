import { Request, Response, NextFunction } from "express";
import { requestsService } from "./service";

export const createRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const donationRequest = await requestsService.submitClaim(
      req.user!.id, 
      req.user!.fullName, 
      req.body, 
      req.ip
    );

    res.status(201).json({
      success: true,
      message: "Donation request submitted successfully",
      data: { request: donationRequest },
    });
  } catch (error) {
    next(error);
  }
};

export const getRequests = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const requests = await requestsService.getClaimsList(req.user!.id, req.user!.role, req.query);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved donation requests",
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
};

export const getRequestById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const donationRequest = await requestsService.getClaimDetails(
      req.params.id, 
      req.user!.id, 
      req.user!.role
    );

    res.status(200).json({
      success: true,
      message: "Successfully retrieved request details",
      data: { request: donationRequest },
    });
  } catch (error) {
    next(error);
  }
};

export const approveRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const donationRequest = await requestsService.approveClaim(req.params.id, req.user!.id, req.ip);

    res.status(200).json({
      success: true,
      message: "Request approved successfully. Chat communication enabled.",
      data: { request: donationRequest },
    });
  } catch (error) {
    next(error);
  }
};

export const rejectRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const donationRequest = await requestsService.rejectClaim(
      req.params.id, 
      req.user!.id, 
      req.body.rejectedReason, 
      req.ip
    );

    res.status(200).json({
      success: true,
      message: "Request has been declined. Item returned to public feed.",
      data: { request: donationRequest },
    });
  } catch (error) {
    next(error);
  }
};

export const completeRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const donationRequest = await requestsService.completeClaim(req.params.id, req.user!.id);

    res.status(200).json({
      success: true,
      message: "Donation claimed handover completed successfully.",
      data: { request: donationRequest },
    });
  } catch (error) {
    next(error);
  }
};
