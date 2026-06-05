import { Schema, model, Document, Types } from "mongoose";

export interface IRequest extends Document {
  itemId: Types.ObjectId;
  receiverId: Types.ObjectId;
  contributorId: Types.ObjectId;
  requestMessage?: string;
  status: "pending" | "approved" | "rejected" | "completed";
  approvedAt?: Date;
  completedAt?: Date;
  rejectedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RequestSchema = new Schema<IRequest>(
  {
    itemId: { type: Schema.Types.ObjectId, ref: "Item", required: true },
    receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    contributorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    requestMessage: { type: String, default: "" },
    status: { 
      type: String, 
      enum: ["pending", "approved", "rejected", "completed"], 
      default: "pending" 
    },
    approvedAt: { type: Date },
    completedAt: { type: Date },
    rejectedReason: { type: String },
  },
  { timestamps: true }
);

// Indexes
RequestSchema.index({ itemId: 1 });
RequestSchema.index({ receiverId: 1 });
RequestSchema.index({ contributorId: 1 });
RequestSchema.index({ status: 1 });

export const Request = model<IRequest>("Request", RequestSchema);
