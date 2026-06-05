import { z } from "zod";

export const RegisterSchema = z.object({
  body: z.object({
    fullName: z.string({ required_error: "Full name is required" }).min(2, "Name is too short"),
    email: z.string({ required_error: "Email is required" }).email("Invalid email format"),
    phone: z.string({ required_error: "Phone number is required" }).min(7, "Invalid phone number"),
    password: z.string({ required_error: "Password is required" }).min(6, "Password must be at least 6 characters"),
    role: z.enum(["contributor", "receiver", "admin"], {
      required_error: "Role is required",
    }),
    address: z.string().optional(),
    city: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
  }),
});

export const LoginSchema = z.object({
  body: z.object({
    email: z.string({ required_error: "Email is required" }).email("Invalid email format"),
    password: z.string({ required_error: "Password is required" }),
  }),
});

export const ForgotPasswordSchema = z.object({
  body: z.object({
    email: z.string({ required_error: "Email is required" }).email("Invalid email format"),
  }),
});

export const ResetPasswordSchema = z.object({
  body: z.object({
    token: z.string({ required_error: "Reset token is required" }),
    newPassword: z.string({ required_error: "New password is required" }).min(6, "Password is too short"),
  }),
});

export const VerifyEmailSchema = z.object({
  body: z.object({
    email: z.string({ required_error: "Email is required" }).email("Invalid email format"),
    code: z.string({ required_error: "Verification code is required" }).length(6, "Verification code must be exactly 6 digits"),
  }),
});

export const ResendVerificationSchema = z.object({
  body: z.object({
    email: z.string({ required_error: "Email is required" }).email("Invalid email format"),
  }),
});
