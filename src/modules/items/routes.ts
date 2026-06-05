import { Router } from "express";
import { createItem, getItems, getItemById, updateItem, deleteItem } from "./controller";
import { protect, restrictTo } from "../../middlewares/auth";
import { validate } from "../../middlewares/validate";
import { CreateItemSchema, UpdateItemSchema } from "./validator";

const router = Router();

// Public routes
router.get("/", getItems);
router.get("/:id", getItemById);

// Protected routes
router.post("/", protect, restrictTo("contributor"), validate(CreateItemSchema), createItem);
router.put("/:id", protect, validate(UpdateItemSchema), updateItem);
router.delete("/:id", protect, deleteItem);

export default router;
