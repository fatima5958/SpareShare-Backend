import { usersRepository } from "./repository";
import { IUser } from "./model";
import { NotFoundError, BadRequestError } from "../../utils/errors";
import { AuditLog } from "../admin/saved-listings-and-audit";

export class UsersService {
  async getUserProfile(userId: string): Promise<IUser> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User profile not found.");
    }
    return user;
  }

  async updateUserProfile(userId: string, updateData: any): Promise<IUser> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User profile not found.");
    }

    const { fullName, phone, profileImage, address, city, latitude, longitude } = updateData;

    if (fullName) user.fullName = fullName;
    if (phone) user.phone = phone;
    if (profileImage !== undefined) user.profileImage = profileImage;
    if (address) user.address = address;
    if (city) user.city = city;
    
    if (latitude !== undefined && longitude !== undefined) {
      user.location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
    }

    return user.save();
  }

  async getUserProfilePublic(userId: string): Promise<any> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("Request user profile not found.");
    }

    return {
      id: user.id,
      fullName: user.fullName,
      role: user.role,
      profileImage: user.profileImage,
      city: user.city,
      rating: user.rating,
      totalRatingsCount: user.totalRatingsCount,
      isVerified: user.isVerified,
      joinDate: user.createdAt,
    };
  }

  async getUsersList(queryFilters: any): Promise<IUser[]> {
    const { role, status } = queryFilters;
    const filter: any = {};
    
    if (role) filter.role = role;
    if (status) filter.status = status;

    return usersRepository.find(filter);
  }

  async blockUserProfile(userId: string, adminId: string, ipAddress?: string): Promise<IUser> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("Target user not found.");
    }

    if (user.role === "admin") {
      throw new BadRequestError("Cannot perform block actions on administrators.");
    }

    user.status = "blocked";
    await user.save();

    await AuditLog.create({
      userId: adminId,
      action: "ADMIN_BLOCK_USER",
      details: `Admin blocked user id: ${user.id} (${user.email})`,
      ipAddress,
    });

    return user;
  }

  async unblockUserProfile(userId: string, adminId: string, ipAddress?: string): Promise<IUser> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("Target user not found.");
    }

    user.status = "active";
    await user.save();

    await AuditLog.create({
      userId: adminId,
      action: "ADMIN_UNBLOCK_USER",
      details: `Admin unblocked user id: ${user.id} (${user.email})`,
      ipAddress,
    });

    return user;
  }

  async verifyUserProfile(userId: string, adminId: string, ipAddress?: string): Promise<IUser> {
    const user = await usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("Target user not found.");
    }

    user.isVerified = true;
    await user.save();

    await AuditLog.create({
      userId: adminId,
      action: "ADMIN_VERIFY_USER",
      details: `Admin verified user id: ${user.id} (${user.email})`,
      ipAddress,
    });

    return user;
  }

  async deleteUserProfile(userId: string, adminId: string, ipAddress?: string): Promise<void> {
    const user = await usersRepository.delete(userId);
    if (!user) {
      throw new NotFoundError("User record not found.");
    }

    await AuditLog.create({
      userId: adminId,
      action: "ADMIN_DELETE_USER",
      details: `Admin deleted user id: ${user.id} (${user.email})`,
      ipAddress,
    });
  }
}

export const usersService = new UsersService();
