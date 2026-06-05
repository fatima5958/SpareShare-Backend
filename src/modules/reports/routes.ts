import { Router } from "express";
import { createReport, getReports, resolveReport } from "./controller";
import { protect, restrictTo } from "../../middlewares/auth";

const router = Router();

router.use(protect); // Secure report paths

router.post("/", createReport);

// Admin-only review paths
router.get("/", restrictTo("admin"), getReports);
router.patch("/:id", restrictTo("admin"), resolveReport);

export default router;
