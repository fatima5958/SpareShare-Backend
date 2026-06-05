import { Schema, model, Document } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
  fullName: string;
  email: string;
  phone: string;
  password?: string;
  role: "contributor" | "receiver" | "admin";
  profileImage?: string;
  address?: string;
  city?: string;
  location?: {
    type: "Point";
    coordinates: number[]; // [longitude, latitude]
  };
  isVerified: boolean;
  status: "active" | "suspended" | "blocked" | "pending";
  rating: number;
  totalRatingsCount: number;
  verificationCode?: string;
  verificationCodeExpires?: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true, 
      trim: true 
    },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { 
      type: String, 
      enum: ["contributor", "receiver", "admin"], 
      required: true 
    },
    profileImage: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },
    isVerified: { type: Boolean, default: false },
    status: { 
      type: String, 
      enum: ["active", "suspended", "blocked", "pending"], 
      default: "pending" 
    },
    verificationCode: { type: String, default: "", select: false },
    verificationCodeExpires: { type: Date },
    rating: { type: Number, default: 0 },
    totalRatingsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Indexes
UserSchema.index({ location: "2dsphere" });

// Hash password before saving
UserSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password!, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Compare password helper
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password || "");
};

export const User = model<IUser>("User", UserSchema);
