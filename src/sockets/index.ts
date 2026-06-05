import { Server, Socket } from "socket.io";
import { verifyAccessToken } from "../utils/jwt";
import { Conversation, Message } from "../modules/messages/model";
import { logger } from "../utils/logger";

export const setupSockets = (io: Server): void => {
  // Authentication middleware for Socket.IO connections
  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];

      if (!token) {
        return next(new Error("Socket authentication failed: Token missing."));
      }

      const decoded = verifyAccessToken(token);
      socket.data.userId = decoded.userId;
      socket.data.role = decoded.role;
      next();
    } catch (error) {
      logger.error("Socket Auth verification failure: %O", error);
      next(new Error("Socket authentication failed: Invalid token."));
    }
  });

  io.on("connection", (socket: Socket) => {
    logger.info(`Socket Client Connected. ID: ${socket.id}, User: ${socket.data.userId}`);

    // Event 1: Join Room for private chat channels
    socket.on("joinConversation", async ({ conversationId }: { conversationId: string }) => {
      try {
        const conv = await Conversation.findById(conversationId);
        if (!conv) {
          socket.emit("error", { message: "Target conversation not found." });
          return;
        }

        // Verify participant has rights to join
        if (!conv.participants.some(id => id.toString() === socket.data.userId)) {
          socket.emit("error", { message: "Unauthorized room access." });
          return;
        }

        socket.join(conversationId);
        logger.debug(`Socket client ${socket.id} joined room: ${conversationId}`);
        socket.emit("joinedRoom", { conversationId });
      } catch (error: any) {
        socket.emit("error", { message: error.message });
      }
    });

    // Event 2: Send Message
    socket.on("sendMessage", async ({ 
      conversationId, message, messageType 
    }: { 
      conversationId: string; message: string; messageType?: "text" | "image" 
    }) => {
      try {
        const conv = await Conversation.findById(conversationId);
        if (!conv) {
          socket.emit("error", { message: "Conversation not found." });
          return;
        }

        const newMsg = await Message.create({
          conversationId,
          senderId: socket.data.userId,
          message,
          messageType: messageType || "text",
        });

        // Trigger timestamp updates
        await Conversation.findByIdAndUpdate(conversationId, { updatedAt: new Date() });

        // Broadcast to specific conversation room
        io.to(conversationId).emit("receiveMessage", newMsg);
        logger.debug(`Socket relayed message inside room: ${conversationId}`);
      } catch (error: any) {
        socket.emit("error", { message: error.message });
      }
    });

    // Event 3: Typing status
    socket.on("typing", ({ conversationId, isTyping }: { conversationId: string; isTyping: boolean }) => {
      socket.to(conversationId).emit("typing", { userId: socket.data.userId, isTyping });
    });

    // Event 4: Message Read Receipt
    socket.on("messageRead", async ({ conversationId, messageId }: { conversationId: string; messageId: string }) => {
      try {
        await Message.findByIdAndUpdate(messageId, { isRead: true });
        socket.to(conversationId).emit("messageRead", { messageId });
      } catch (error: any) {
        socket.emit("error", { message: error.message });
      }
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      logger.info(`Socket client disconnected. ID: ${socket.id}`);
    });
  });
};
