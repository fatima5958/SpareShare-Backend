import { Schema, model, Document, Types } from "mongoose";

export interface IReport extends Document {
  reportedBy: Types.ObjectId;
  targetUser?: Types.ObjectId;
  targetItem?: Types.ObjectId;
  reason: string; // e.g. "Fake listing", "Abuse", "Expired item"
  description?: string;
  status: "pending" | "resolved" | "rejected";
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    reportedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    targetUser: { type: Schema.Types.ObjectId, ref: "User" },
    targetItem: { type: Schema.Types.ObjectId, ref: "Item" },
    reason: { type: String, required: true },
    description: { type: String, default: "" },
    status: { 
      type: String, 
      enum: ["pending", "resolved", "rejected"], 
      default: "pending" 
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

ReportSchema.index({ status: 1 });
ReportSchema.index({ reportedBy: 1 });

export const Report = model<IReport>("Report", ReportSchema);
