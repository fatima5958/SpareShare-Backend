import { Request, Response, NextFunction } from "express";
import { authService } from "./service";

const setAuthCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 15 * 60 * 1000, // 15 mins
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { user, verificationRequired, accessToken, refreshToken } = await authService.registerUser(req.body, req.ip);

    if (verificationRequired) {
      res.status(201).json({
        success: true,
        message: "Please verify your email address to complete registration.",
        data: {
          user,
          verificationRequired,
        },
      });
      return;
    }

    setAuthCookies(res, accessToken!, refreshToken!);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: {
        user,
        verificationRequired,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { user, accessToken, refreshToken } = await authService.verifyEmail(req.body, req.ip);

    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: "Email address verified successfully",
      data: {
        user,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const resendVerification = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authService.resendVerification(req.body.email, req.ip);

    res.status(200).json({
      success: true,
      message: "Verification code has been resent to your email.",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { user, accessToken, refreshToken } = await authService.loginUser(req.body, req.ip);

    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: "Successfully logged in",
      data: {
        user,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.status(200).json({
      success: true,
      message: "Successfully logged out",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies.refreshToken || req.body.refreshToken;
    const { accessToken, refreshToken } = await authService.refreshUserTokens(token);

    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: "Session token refreshed",
      data: {
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { resetToken } = await authService.requestPasswordReset(req.body.email);

    res.status(200).json({
      success: true,
      message: "If the email exists, a password reset code has been logged/sent.",
      data: {
        resetToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authService.executePasswordReset(req.body, req.ip);

    res.status(200).json({
      success: true,
      message: "Password has been successfully updated. Please login with your new credentials.",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
