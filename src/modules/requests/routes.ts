import { Router } from "express";
import { createRequest, getRequests, getRequestById, approveRequest, rejectRequest, completeRequest } from "./controller";
import { protect, restrictTo } from "../../middlewares/auth";

const router = Router();

router.use(protect); // All request routes require authentication

router.post("/", restrictTo("receiver"), createRequest);
router.get("/", getRequests);
router.get("/:id", getRequestById);
router.patch("/:id/approve", restrictTo("contributor"), approveRequest);
router.patch("/:id/reject", restrictTo("contributor"), rejectRequest);
router.patch("/:id/complete", completeRequest);

export default router;
