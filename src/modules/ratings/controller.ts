import { Request, Response, NextFunction } from "express";
import { Rating } from "./model";
import { User } from "../users/model";
import { Request as DonationRequest } from "../requests/model";
import { NotFoundError, BadRequestError } from "../../utils/errors";
import { Types } from "mongoose";

export const createRating = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { contributorId, receiverId, requestId, stars, review } = req.body;

    const donationRequest = await DonationRequest.findById(requestId);
    if (!donationRequest) {
      return next(new NotFoundError("Claim request reference not found."));
    }

    if (donationRequest.status !== "completed") {
      return next(new BadRequestError("Transactions must be marked complete before submitting feedback ratings."));
    }

    const targetId = contributorId || receiverId;
    if (!targetId) {
      return next(new BadRequestError("Missing target user references for rating."));
    }

    // Check if the user already submitted a rating for this request
    const existingRating = await Rating.findOne({
      requestId,
      ratedById: req.user!.id,
    });

    if (existingRating) {
      return next(new BadRequestError("You have already submitted review rating feedback for this transaction."));
    }

    // Create the Rating
    const newRating = await Rating.create({
      contributorId: contributorId ? new Types.ObjectId(contributorId) : undefined,
      receiverId: receiverId ? new Types.ObjectId(receiverId) : undefined,
      ratedById: req.user!.id,
      requestId,
      stars,
      review: review || "",
    });

    // Dynamic User Average Calculation
    const filter = contributorId 
      ? { contributorId: new Types.ObjectId(contributorId) } 
      : { receiverId: new Types.ObjectId(receiverId) };

    const ratingsList = await Rating.find(filter);
    const totalCount = ratingsList.length;
    const totalStars = ratingsList.reduce((sum, r) => sum + r.stars, 0);
    const calculatedAvg = parseFloat((totalStars / totalCount).toFixed(1));

    // Update target User document aggregates
    await User.findByIdAndUpdate(targetId, {
      rating: calculatedAvg,
      totalRatingsCount: totalCount,
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully.",
      data: { rating: newRating },
    });
  } catch (error) {
    next(error);
  }
};

export const getUserRatings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;

    const ratings = await Rating.find({
      $or: [
        { contributorId: new Types.ObjectId(userId) },
        { receiverId: new Types.ObjectId(userId) }
      ]
    })
      .populate("ratedById", "fullName profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Successfully retrieved user ratings feed",
      data: { ratings },
    });
  } catch (error) {
    next(error);
  }
};
