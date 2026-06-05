import { Router } from "express";
import { createRating, getUserRatings } from "./controller";
import { protect } from "../../middlewares/auth";

const router = Router();

router.post("/", protect, createRating);
router.get("/:userId", getUserRatings);

export default router;
