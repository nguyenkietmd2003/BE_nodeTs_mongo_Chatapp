import { to } from "await-to-js";
import { StatusCodes } from "http-status-codes";
import { ObjectId } from "mongodb";
import type { IMessageFilter } from "interface/message.js";
import { AppError } from "../model/error.js";
import { Message } from "../model/message.js";
import BaseApp from "./base.js";

const where = "App.message";

export class MessageApp extends BaseApp {
  // load lịch sử chat
  async getPaginate(filters: IMessageFilter) {
    const [error, result] = await to(
      this.getStore()!.message()!.getPaginate(filters)
    );

    if (error) {
      throw new AppError({
        id: `${where}.getPaginate`,
        message: "Lấy danh sách tin nhắn thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    return result;
  }

  // gửi tin nhắn
  async sendMessage(senderId: string, payload: any) {
    const store = this.getStore();

    try {
      // validate client data
      const data = await Message.sequelize(payload);

      const conversation = await store
        .conversation()!
        .findById(data.conversationId);

      if (!conversation) {
        throw new AppError({
          id: `${where}.sendMessage`,
          message: "Conversation không tồn tại",
          statusCode: StatusCodes.NOT_FOUND,
        });
      }

      // check quyền
      const isMember = conversation.members.some(
        (id) => id.toString() === senderId
      );

      if (!isMember) {
        throw new AppError({
          id: `${where}.permission`,
          message: "Bạn không thuộc conversation này",
          statusCode: StatusCodes.FORBIDDEN,
        });
      }

      // tạo message
      const message = new Message({
        conversationId: new ObjectId(data.conversationId),
        senderId: new ObjectId(senderId),
        content: data.content,
        type: data.type,
        seenBy: [],
      });

      message.preSave(new ObjectId(senderId));

      const savedMessage = await store.message()!.createOne(message);

      // update conversation.lastMessage
      conversation.lastMessage = {
        content: savedMessage.content,
        senderId: savedMessage.senderId,
        createdAt: savedMessage.createdAt!,
      };

      await store
        .conversation()!
        .updateOne(conversation._id!.toString(), conversation);

      return savedMessage;
    } catch (error: any) {
      throw new AppError({
        id: `${where}.sendMessage`,
        message: "Gửi tin nhắn thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
