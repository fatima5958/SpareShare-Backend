import { requestsRepository } from "./repository";
import { IRequest } from "./model";
import { Item } from "../items/model";
import { NotFoundError, BadRequestError, ForbiddenError } from "../../utils/errors";
import { createNotification } from "../notifications/service";
import { AuditLog } from "../admin/saved-listings-and-audit";
import mongoose from "mongoose";

export class RequestsService {
  async submitClaim(receiverId: string, receiverName: string, claimData: any, ipAddress?: string): Promise<IRequest> {
    const { itemId, requestMessage } = claimData;

    // Use atomic operation or Mongoose session if needed. For Atlas, simple find-and-update checks:
    const item = await Item.findById(itemId);
    if (!item) {
      throw new NotFoundError("The requested item does not exist.");
    }

    if (item.availabilityStatus !== "available") {
      throw new BadRequestError("This item is no longer available for claims.");
    }

    // A contributor cannot request their own listing
    if (item.contributorId.toString() === receiverId) {
      throw new BadRequestError("Contributors cannot submit claims for their own listings.");
    }

    // Enforce check constraint: prevent duplicate pending claims per receiver per item
    const existingRequest = await requestsRepository.findOne({
      itemId,
      receiverId,
      status: "pending",
    });

    if (existingRequest) {
      throw new BadRequestError("You already have an active pending request for this item.");
    }

    // Create Request
    const newRequest = await requestsRepository.create({
      itemId: itemId as any,
      receiverId: receiverId as any,
      contributorId: item.contributorId,
      requestMessage: requestMessage || "",
      status: "pending",
    });

    // Soft update item state to pending
    item.availabilityStatus = "pending";
    await item.save();

    // Trigger Notification for the Contributor
    await createNotification({
      userId: item.contributorId,
      title: "New Claim Request",
      body: `${receiverName} submitted a claim request for your listing: "${item.title}".`,
      type: "RequestReceived",
      referenceId: newRequest.id,
    });

    await AuditLog.create({
      userId: receiverId,
      action: "CREATE_REQUEST",
      details: `Submitted request for item: ${item.title} (ID: ${item.id})`,
      ipAddress,
    });

    return newRequest;
  }

  async getClaimsList(userId: string, role: string, queryFilters: any): Promise<IRequest[]> {
    const { status } = queryFilters;
    const filter: any = {};

    if (status) {
      filter.status = status;
    }

    if (role === "contributor") {
      filter.contributorId = userId;
    } else if (role === "receiver") {
      filter.receiverId = userId;
    }

    return requestsRepository.find(filter);
  }

  async getClaimDetails(requestId: string, userId: string, role: string): Promise<IRequest> {
    const donationRequest = await requestsRepository.findByIdWithDetails(requestId);
    if (!donationRequest) {
      throw new NotFoundError("Claim request record not found.");
    }

    // Access control
    if (
      donationRequest.contributorId._id.toString() !== userId &&
      donationRequest.receiverId._id.toString() !== userId &&
      role !== "admin"
    ) {
      throw new ForbiddenError("Unauthorized view restriction.");
    }

    return donationRequest;
  }

  async approveClaim(requestId: string, contributorId: string, ipAddress?: string): Promise<IRequest> {
    const donationRequest = await requestsRepository.findById(requestId);
    if (!donationRequest) {
      throw new NotFoundError("Request not found.");
    }

    if (donationRequest.contributorId.toString() !== contributorId) {
      throw new ForbiddenError("Only the item contributor can approve this request.");
    }

    if (donationRequest.status !== "pending") {
      throw new BadRequestError(`Cannot approve request with status: ${donationRequest.status}`);
    }

    // Mark Request as Approved
    donationRequest.status = "approved";
    donationRequest.approvedAt = new Date();
    await donationRequest.save();

    // Mark Item as Claimed
    const item = await Item.findById(donationRequest.itemId);
    if (item) {
      item.availabilityStatus = "claimed";
      await item.save();
    }

    // Notify Receiver
    await createNotification({
      userId: donationRequest.receiverId,
      title: "Claim Approved!",
      body: `Your claim request for "${item?.title || 'Listing'}" has been approved! Chat is now enabled.`,
      type: "RequestApproved",
      referenceId: donationRequest.id,
    });

    await AuditLog.create({
      userId: contributorId,
      action: "APPROVE_REQUEST",
      details: `Approved request ID: ${donationRequest.id} for item: ${item?.title}`,
      ipAddress,
    });

    return donationRequest;
  }

  async rejectClaim(requestId: string, contributorId: string, rejectedReason: string, ipAddress?: string): Promise<IRequest> {
    const donationRequest = await requestsRepository.findById(requestId);
    if (!donationRequest) {
      throw new NotFoundError("Request not found.");
    }

    if (donationRequest.contributorId.toString() !== contributorId) {
      throw new ForbiddenError("Only the item contributor can reject this request.");
    }

    if (donationRequest.status !== "pending") {
      throw new BadRequestError("Can only reject pending requests.");
    }

    // Mark Request as Rejected
    donationRequest.status = "rejected";
    donationRequest.rejectedReason = rejectedReason || "No reason specified";
    await donationRequest.save();

    // Reset Item availability back to available
    const item = await Item.findById(donationRequest.itemId);
    if (item) {
      item.availabilityStatus = "available";
      await item.save();
    }

    // Notify Receiver
    await createNotification({
      userId: donationRequest.receiverId,
      title: "Request Declined",
      body: `Your request for "${item?.title || 'Listing'}" was declined. Reason: ${rejectedReason || 'No reason provided.'}`,
      type: "RequestRejected",
      referenceId: donationRequest.id,
    });

    return donationRequest;
  }

  async completeClaim(requestId: string, userId: string): Promise<IRequest> {
    const donationRequest = await requestsRepository.findById(requestId);
    if (!donationRequest) {
      throw new NotFoundError("Request not found.");
    }

    if (
      donationRequest.contributorId.toString() !== userId &&
      donationRequest.receiverId.toString() !== userId
    ) {
      throw new ForbiddenError("Unauthorized status mutation.");
    }

    if (donationRequest.status !== "approved") {
      throw new BadRequestError("Requests must be approved first before marking as complete.");
    }

    donationRequest.status = "completed";
    donationRequest.completedAt = new Date();
    await donationRequest.save();

    return donationRequest;
  }
}

export const requestsService = new RequestsService();
