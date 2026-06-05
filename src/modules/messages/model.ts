import { Schema, model, Document, Types } from "mongoose";

// --- CONVERSATION MODEL ---
export interface IConversation extends Document {
  participants: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
  },
  { timestamps: true }
);

ConversationSchema.index({ participants: 1 });

export const Conversation = model<IConversation>("Conversation", ConversationSchema);


// --- MESSAGE MODEL ---
export interface IMessage extends Document {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  message: string;
  messageType: "text" | "image";
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true },
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    messageType: { 
      type: String, 
      enum: ["text", "image"], 
      default: "text" 
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

MessageSchema.index({ conversationId: 1 });
MessageSchema.index({ senderId: 1 });
MessageSchema.index({ createdAt: 1 });

export const Message = model<IMessage>("Message", MessageSchema);
