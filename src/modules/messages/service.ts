import { messagesRepository } from "./repository";
import { IConversation, IMessage } from "./model";
import { NotFoundError, ForbiddenError, BadRequestError } from "../../utils/errors";
import { Types } from "mongoose";

export class MessagesService {
  async getUserConversations(userId: string): Promise<IConversation[]> {
    return messagesRepository.findConversations(userId);
  }

  async getConversationHistory(conversationId: string, userId: string): Promise<IMessage[]> {
    const conversation = await messagesRepository.findConversationById(conversationId);
    if (!conversation) {
      throw new NotFoundError("Conversation record not found.");
    }

    if (!conversation.participants.some(id => id.toString() === userId)) {
      throw new ForbiddenError("Unauthorized view restriction.");
    }

    return messagesRepository.findMessages(conversationId);
  }

  async postMessage(senderId: string, payload: any): Promise<IMessage> {
    const { conversationId, message, messageType, receiverId } = payload;

    let targetConvId = conversationId;

    // Optional Auto Conversation Initialization
    if (!targetConvId && receiverId) {
      const existingConv = await messagesRepository.findConversationBetween(senderId, receiverId);

      if (existingConv) {
        targetConvId = existingConv.id;
      } else {
        const newConv = await messagesRepository.createConversation([senderId, receiverId]);
        targetConvId = newConv.id;
      }
    }

    if (!targetConvId) {
      throw new BadRequestError("Missing conversation target parameters.");
    }

    const newMsg = await messagesRepository.createMessage({
      conversationId: targetConvId as any,
      senderId: senderId as any,
      message,
      messageType: messageType || "text",
    });

    // Update conversation updatedAt timestamp
    const conv = await messagesRepository.findConversationById(targetConvId);
    if (conv) {
      conv.updatedAt = new Date();
      await conv.save();
    }

    return newMsg;
  }
}

export const messagesService = new MessagesService();
