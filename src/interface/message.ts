import { ObjectId } from "mongodb";

//
export interface IMessage {
  _id?: ObjectId;
  conversationId: ObjectId;
  senderId: ObjectId;
  content: string;
  type: "text" | "image" | "file";
  seenBy: ObjectId[];
  createdAt?: Date;
  deletedAt?: Date | null;
}

export interface IMessageFilter {
  conversationId?: string;
  ids?: string[];
  page?: number;
  limit?: number;
}
