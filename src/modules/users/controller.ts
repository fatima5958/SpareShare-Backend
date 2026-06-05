import { Request, Response, NextFunction } from "express";
import { usersService } from "./service";

export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await usersService.getUserProfile(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved active user profile",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await usersService.updateUserProfile(req.user!.id, req.body);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const publicProfile = await usersService.getUserProfilePublic(req.params.id);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved public user profile",
      data: { user: publicProfile },
    });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const users = await usersService.getUsersList(req.query);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved users roster list",
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

export const blockUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await usersService.blockUserProfile(req.params.id, req.user!.id, req.ip);

    res.status(200).json({
      success: true,
      message: "User has been successfully blocked",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const unblockUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await usersService.unblockUserProfile(req.params.id, req.user!.id, req.ip);

    res.status(200).json({
      success: true,
      message: "User has been successfully unblocked",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await usersService.verifyUserProfile(req.params.id, req.user!.id, req.ip);

    res.status(200).json({
      success: true,
      message: "User status updated to verified",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await usersService.deleteUserProfile(req.params.id, req.user!.id, req.ip);

    res.status(200).json({
      success: true,
      message: "User record successfully deleted",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
