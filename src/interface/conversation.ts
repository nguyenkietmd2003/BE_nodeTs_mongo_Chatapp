import type { ObjectId } from "mongodb";

export interface IConversation {
  _id?: ObjectId;
  type: "private" | "group";
  members: ObjectId[];

  lastMessage?: {
    content: string;
    senderId: ObjectId;
    createdAt: Date;
  };

  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export interface IConversationFilter {
  userId?: string;
  type?: "private" | "group";
  ids?: string[];
  page?: number;
  limit?: number;
}
