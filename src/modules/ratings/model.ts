import { Schema, model, Document, Types } from "mongoose";

export interface IRating extends Document {
  contributorId?: Types.ObjectId; // User receiving rating if contributor
  receiverId?: Types.ObjectId;    // User receiving rating if receiver
  ratedById: Types.ObjectId;      // User submitting rating
  requestId: Types.ObjectId;
  stars: number; // 1 to 5
  review?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RatingSchema = new Schema<IRating>(
  {
    contributorId: { type: Schema.Types.ObjectId, ref: "User" },
    receiverId: { type: Schema.Types.ObjectId, ref: "User" },
    ratedById: { type: Schema.Types.ObjectId, ref: "User", required: true },
    requestId: { type: Schema.Types.ObjectId, ref: "Request", required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    review: { type: String, default: "" },
  },
  { timestamps: true }
);

RatingSchema.index({ contributorId: 1 });
RatingSchema.index({ receiverId: 1 });
RatingSchema.index({ requestId: 1 });

export const Rating = model<IRating>("Rating", RatingSchema);
