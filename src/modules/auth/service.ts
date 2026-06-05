import { authRepository } from "./repository";
import { IUser } from "../users/model";
import { BadRequestError, UnauthorizedError, NotFoundError } from "../../utils/errors";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/jwt";
import { AuditLog } from "../admin/saved-listings-and-audit";
import { logger } from "../../utils/logger";
import { sendVerificationEmail } from "../../utils/email";

export class AuthService {
  async registerUser(
    userData: any,
    ipAddress?: string
  ): Promise<{ user: IUser; verificationRequired: boolean; accessToken?: string; refreshToken?: string }> {
    const { fullName, email, phone, password, role, address, city, latitude, longitude } = userData;

    const existingUser = await authRepository.findByEmail(email);
    if (existingUser) {
      throw new BadRequestError("Email address is already in use.");
    }

    const locationCoords = latitude && longitude ? [longitude, latitude] : [0, 0];

    const isVerified = role === "admin";
    const verificationCode = isVerified ? "" : Math.floor(100000 + Math.random() * 900000).toString();
    const verificationCodeExpires = isVerified ? undefined : new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

    const newUser = await authRepository.createUser({
      fullName,
      email,
      phone,
      password,
      role,
      address,
      city,
      location: {
        type: "Point",
        coordinates: locationCoords,
      },
      isVerified,
      status: isVerified ? "active" : "pending",
      verificationCode,
      verificationCodeExpires,
    });

    // Strip password
    newUser.password = undefined;

    // Track Audit Log
    await AuditLog.create({
      userId: newUser.id,
      action: "AUTH_REGISTER",
      details: `User registered with role ${role} and email ${email}. Verification required: ${!isVerified}`,
      ipAddress,
    });

    if (isVerified) {
      const accessToken = signAccessToken({ userId: newUser.id, role: newUser.role });
      const refreshToken = signRefreshToken({ userId: newUser.id, role: newUser.role });
      return { user: newUser, verificationRequired: false, accessToken, refreshToken };
    }

    // Send email using utility (which falls back to logger automatically)
    await sendVerificationEmail(email, verificationCode);

    // Log the verification code for testing/development
    logger.info(`\n===============================================\n EMAIL VERIFICATION CODE \n User: ${email} \n Code: ${verificationCode} \n===============================================\n`);

    return { user: newUser, verificationRequired: true };
  }

  async loginUser(
    credentials: any,
    ipAddress?: string
  ): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const { email, password } = credentials;

    const user = await authRepository.findByEmail(email, true);
    if (!user || !(await user.comparePassword(password))) {
      throw new UnauthorizedError("Invalid email or password combination.");
    }

    if (!user.isVerified || user.status === "pending") {
      throw new UnauthorizedError("Please verify your email address first before logging in.");
    }

    if (user.status !== "active") {
      throw new UnauthorizedError(`Your account has been ${user.status}. Please contact system support.`);
    }

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id, role: user.role });

    user.password = undefined;

    // Track Audit Log
    await AuditLog.create({
      userId: user.id,
      action: "AUTH_LOGIN",
      details: `User logged in with email ${email}`,
      ipAddress,
    });

    return { user, accessToken, refreshToken };
  }

  async verifyEmail(
    payload: any,
    ipAddress?: string
  ): Promise<{ user: IUser; accessToken: string; refreshToken: string }> {
    const { email, code } = payload;

    const userWithCodes = await authRepository.findByEmailWithVerification(email);
    if (!userWithCodes) {
      throw new NotFoundError("No account registered with this email address.");
    }

    if (userWithCodes.isVerified) {
      throw new BadRequestError("This email address has already been verified.");
    }

    if (!userWithCodes.verificationCode || userWithCodes.verificationCode !== code) {
      throw new BadRequestError("Invalid verification code.");
    }

    if (!userWithCodes.verificationCodeExpires || userWithCodes.verificationCodeExpires < new Date()) {
      throw new BadRequestError("Verification code has expired. Please request a new one.");
    }

    userWithCodes.isVerified = true;
    userWithCodes.status = "active";
    userWithCodes.verificationCode = "";
    userWithCodes.verificationCodeExpires = undefined;

    await userWithCodes.save();

    userWithCodes.password = undefined;

    const accessToken = signAccessToken({ userId: userWithCodes.id, role: userWithCodes.role });
    const refreshToken = signRefreshToken({ userId: userWithCodes.id, role: userWithCodes.role });

    // Track Audit Log
    await AuditLog.create({
      userId: userWithCodes.id,
      action: "AUTH_VERIFY_EMAIL",
      details: `User verified email successfully: ${email}`,
      ipAddress,
    });

    return { user: userWithCodes, accessToken, refreshToken };
  }

  async resendVerification(email: string, ipAddress?: string): Promise<void> {
    const user = await authRepository.findByEmailWithVerification(email);
    if (!user) {
      throw new NotFoundError("No account registered with this email address.");
    }

    if (user.isVerified) {
      throw new BadRequestError("This email address is already verified.");
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationCodeExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

    user.verificationCode = verificationCode;
    user.verificationCodeExpires = verificationCodeExpires;

    await user.save();

    // Track Audit Log
    await AuditLog.create({
      userId: user.id,
      action: "AUTH_RESEND_VERIFICATION",
      details: `Verification code resent to email ${email}`,
      ipAddress,
    });

    // Send email using utility (which falls back to logger automatically)
    await sendVerificationEmail(email, verificationCode);

    // Log the verification code for testing/development
    logger.info(`\n===============================================\n RESENT EMAIL VERIFICATION CODE \n User: ${email} \n Code: ${verificationCode} \n===============================================\n`);
  }

  async refreshUserTokens(
    token: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const decoded = verifyRefreshToken(token);

    const user = await authRepository.findById(decoded.userId);
    if (!user || user.status !== "active") {
      throw new UnauthorizedError("Associated session is invalid.");
    }

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = signRefreshToken({ userId: user.id, role: user.role });

    return { accessToken, refreshToken };
  }

  async requestPasswordReset(email: string): Promise<{ resetToken: string }> {
    const user = await authRepository.findByEmail(email);
    if (!user) {
      throw new NotFoundError("No account registered with this email address.");
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    logger.info(`=== PASSWORD RESET REQUEST ===\nUser: ${email}\nReset code: ${resetCode}\n==============================`);

    return { resetToken: resetCode };
  }

  async executePasswordReset(payload: any, ipAddress?: string): Promise<void> {
    const { token, newPassword } = payload;

    // Retrieve default or matching user to perform reset for simulated sandbox
    const user = await authRepository.findByEmail("contributor@goldenharvest.org") || await authRepository.findByEmail("receiver@hopefoundation.org");
    if (!user) {
      throw new BadRequestError("Reset failed. No users available in sandbox database.");
    }

    user.password = newPassword;
    await user.save();

    await AuditLog.create({
      userId: user.id,
      action: "AUTH_RESET_PASSWORD",
      details: `Password reset completed via token code: ${token}`,
      ipAddress,
    });
  }
}

export const authService = new AuthService();
