import { Conversation, Message, IConversation, IMessage } from "./model";

export class MessagesRepository {
  async findConversations(userId: string): Promise<IConversation[]> {
    return Conversation.find({ participants: userId })
      .populate("participants", "fullName email role profileImage")
      .sort({ updatedAt: -1 });
  }

  async findConversationById(id: string): Promise<IConversation | null> {
    return Conversation.findById(id);
  }

  async findConversationBetween(userA: string, userB: string): Promise<IConversation | null> {
    return Conversation.findOne({
      participants: { $all: [userA, userB] },
    });
  }

  async createConversation(participants: string[]): Promise<IConversation> {
    return Conversation.create({ participants });
  }

  async findMessages(conversationId: string): Promise<IMessage[]> {
    return Message.find({ conversationId })
      .populate("senderId", "fullName profileImage")
      .sort({ createdAt: 1 });
  }

  async createMessage(msgData: Partial<IMessage>): Promise<IMessage> {
    return Message.create(msgData);
  }
}
export const messagesRepository = new MessagesRepository();
