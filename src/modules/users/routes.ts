import { Router } from "express";
import { getProfile, updateProfile, getUserById, getUsers, blockUser, unblockUser, deleteUser, verifyUser } from "./controller";
import { protect, restrictTo } from "../../middlewares/auth";

const router = Router();

// Profile paths
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

// Public query path
router.get("/:id", getUserById);

// Admin-only operations
router.get("/", protect, restrictTo("admin"), getUsers);
router.patch("/block/:id", protect, restrictTo("admin"), blockUser);
router.patch("/unblock/:id", protect, restrictTo("admin"), unblockUser);
router.patch("/verify/:id", protect, restrictTo("admin"), verifyUser);
router.delete("/:id", protect, restrictTo("admin"), deleteUser);

export default router;
