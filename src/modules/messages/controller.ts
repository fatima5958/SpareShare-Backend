import { Request, Response, NextFunction } from "express";
import { messagesService } from "./service";

export const getConversations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const conversations = await messagesService.getUserConversations(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved conversations list",
      data: { conversations },
    });
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const messages = await messagesService.getConversationHistory(req.params.conversationId, req.user!.id);

    res.status(200).json({
      success: true,
      message: "Successfully retrieved conversation message history",
      data: { messages },
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessageRest = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const newMsg = await messagesService.postMessage(req.user!.id, req.body);

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: { message: newMsg },
    });
  } catch (error) {
    next(error);
  }
};
