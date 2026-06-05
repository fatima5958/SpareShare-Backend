import { Router } from "express";
import { register, login, logout, refresh, forgotPassword, resetPassword, verifyEmail, resendVerification } from "./controller";
import { validate } from "../../middlewares/validate";
import { RegisterSchema, LoginSchema, ForgotPasswordSchema, ResetPasswordSchema, VerifyEmailSchema, ResendVerificationSchema } from "./validator";

const router = Router();

router.post("/register", validate(RegisterSchema), register);
router.post("/login", validate(LoginSchema), login);
router.post("/logout", logout);
router.post("/refresh", refresh);
router.post("/forgot-password", validate(ForgotPasswordSchema), forgotPassword);
router.post("/reset-password", validate(ResetPasswordSchema), resetPassword);
router.post("/verify-email", validate(VerifyEmailSchema), verifyEmail);
router.post("/resend-verification", validate(ResendVerificationSchema), resendVerification);

export default router;
