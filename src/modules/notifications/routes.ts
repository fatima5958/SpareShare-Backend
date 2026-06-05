import { Router } from "express";
import { getNotifications, markAsRead, archiveNotification } from "./controller";
import { protect } from "../../middlewares/auth";

const router = Router();

router.use(protect); // All routes protected

router.get("/", getNotifications);
router.patch("/read/:id", markAsRead);
router.patch("/archive/:id", archiveNotification);

export default router;
