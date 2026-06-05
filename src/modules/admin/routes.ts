import { Router } from "express";
import { getDashboardStats, getAuditLogs } from "./controller";
import { protect, restrictTo } from "../../middlewares/auth";

const router = Router();

router.use(protect, restrictTo("admin")); // Bouncer protections restricting all routes to active Administrators

router.get("/dashboard", getDashboardStats);
router.get("/audit-logs", getAuditLogs);

export default router;
