import { to } from "await-to-js";
import { StatusCodes } from "http-status-codes";
import { ObjectId } from "mongodb";
import type { IConversationFilter } from "interface/conversation.js";
import { AppError } from "../model/error.js";
import { Conversation } from "../model/conversation.js";
import BaseApp from "./base.js";

const where = "App.conversation";

export class ConversationApp extends BaseApp {
  // load list chat
  async getPaginate(filters: IConversationFilter) {
    const [error, result] = await to(
      this.getStore()!.conversation()!.getPaginate(filters)
    );

    if (error) {
      throw new AppError({
        id: `${where}.getPaginate`,
        message: "Lấy danh sách conversation thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    return result;
  }

  async getById(conversationId: string) {
    const [error, data] = await to(
      this.getStore()!.conversation()!.findById(conversationId)
    );

    if (error) {
      throw new AppError({
        id: `${where}.getById`,
        message: "Lấy conversation thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    if (!data) {
      throw new AppError({
        id: `${where}.getById`,
        message: "Conversation không tồn tại",
        statusCode: StatusCodes.NOT_FOUND,
      });
    }

    return data;
  }

  // tạo conversation 1–1 (nếu chưa có)
  async createPrivate(userId: string, targetUserId: string) {
    try {
      const store = this.getStore()!.conversation()!;

      const existed = await store.findPrivateConversation(userId, targetUserId);

      if (existed) return existed;

      const data = await Conversation.sequelize({
        type: "private",
        members: [userId, targetUserId],
      });

      const conversation = new Conversation({
        type: "private",
        members: data.members!.map((id) => new ObjectId(id)),
      });

      conversation.preSave();

      return await store.createOne(conversation);
    } catch (error: any) {
      throw new AppError({
        id: `${where}.createPrivate`,
        message: "Tạo conversation thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
