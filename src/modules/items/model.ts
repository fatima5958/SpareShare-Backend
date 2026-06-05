import { Schema, model, Document, Types } from "mongoose";

export interface IItem extends Document {
  contributorId: Types.ObjectId;
  title: string;
  description: string;
  category: "food" | "grocery" | "clothes" | "household_essential" | "appliance";
  quantity: number;
  unit: string; // e.g. "kg", "units", "loaves"
  condition: string; // e.g. "Fresh", "Good", "Lightly Used"
  expiryDate?: Date;
  images: string[];
  locationName: string; // String representation like "Sandton, JHB"
  location: {
    type: "Point";
    coordinates: number[]; // [longitude, latitude]
  };
  availabilityStatus: "available" | "claimed" | "pending" | "expired";
  pickupInstructions?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ItemSchema = new Schema<IItem>(
  {
    contributorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { 
      type: String, 
      enum: ["food", "grocery", "clothes", "household_essential", "appliance"], 
      required: true 
    },
    quantity: { type: Number, required: true },
    unit: { type: String, required: true },
    condition: { type: String, required: true },
    expiryDate: { type: Date },
    images: { type: [String], default: [] },
    locationName: { type: String, required: true },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    },
    availabilityStatus: { 
      type: String, 
      enum: ["available", "claimed", "pending", "expired"], 
      default: "available" 
    },
    pickupInstructions: { type: String, default: "" },
  },
  { timestamps: true }
);

// Indexes for smart geospatial search, matching search term, and category lookups
ItemSchema.index({ location: "2dsphere" });
ItemSchema.index({ category: 1 });
ItemSchema.index({ availabilityStatus: 1 });
ItemSchema.index({ title: "text", description: "text" }); // Text index for full text search!

export const Item = model<IItem>("Item", ItemSchema);
