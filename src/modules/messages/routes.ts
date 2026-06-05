import { Router } from "express";
import { getConversations, getMessages, sendMessageRest } from "./controller";
import { protect } from "../../middlewares/auth";

const router = Router();

router.use(protect); // Secure message routing limits

router.get("/conversations", getConversations);
router.get("/:conversationId/history", getMessages);
router.post("/send", sendMessageRest);

export default router;
