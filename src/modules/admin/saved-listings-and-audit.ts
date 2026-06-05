import { Schema, model, Document, Types } from "mongoose";

// --- SAVED LISTINGS MODEL ---
export interface ISavedListing extends Document {
  userId: Types.ObjectId;
  itemId: Types.ObjectId;
  createdAt: Date;
}

const SavedListingSchema = new Schema<ISavedListing>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    itemId: { type: Schema.Types.ObjectId, ref: "Item", required: true },
  },
  { timestamps: true }
);

SavedListingSchema.index({ userId: 1, itemId: 1 }, { unique: true });

export const SavedListing = model<ISavedListing>("SavedListing", SavedListingSchema);


// --- AUDIT LOGS MODEL ---
export interface IAuditLog extends Document {
  userId?: Types.ObjectId;
  action: string; // e.g. "AUTH_LOGIN", "CREATE_LISTING", "BLOCK_USER"
  details: string;
  ipAddress?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true },
    details: { type: String, required: true },
    ipAddress: { type: String, default: "" },
  },
  { timestamps: true }
);

AuditLogSchema.index({ userId: 1 });
AuditLogSchema.index({ action: 1 });
AuditLogSchema.index({ createdAt: -1 });

export const AuditLog = model<IAuditLog>("AuditLog", AuditLogSchema);
