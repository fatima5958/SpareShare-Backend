import { Schema, model, Document, Types } from "mongoose";

export interface INotification extends Document {
  userId: Types.ObjectId;
  title: string;
  body: string;
  type: "RequestReceived" | "RequestApproved" | "RequestRejected" | "ItemExpiry" | "ReportCreated" | "MessageReceived";
  isRead: boolean;
  isArchived?: boolean;
  referenceId?: Types.ObjectId; // E.g. RequestId or ItemId or ConversationId
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    type: { 
      type: String, 
      enum: ["RequestReceived", "RequestApproved", "RequestRejected", "ItemExpiry", "ReportCreated", "MessageReceived"], 
      required: true 
    },
    isRead: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    referenceId: { type: Schema.Types.ObjectId },
  },
  { timestamps: true }
);

// Indexes
NotificationSchema.index({ userId: 1 });
NotificationSchema.index({ isRead: 1 });
NotificationSchema.index({ createdAt: -1 });

export const Notification = model<INotification>("Notification", NotificationSchema);
