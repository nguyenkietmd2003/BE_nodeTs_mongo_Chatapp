import type { ObjectId } from "mongodb";
import * as yup from "yup";
import { to } from "await-to-js";
import { invalidInformation, validateWithYup } from "../utils/validation.js";
import type { IMessage } from "../interface/message.js";

const where = "model.message";

export class Message implements IMessage {
  _id?: ObjectId;
  conversationId: ObjectId;
  senderId: ObjectId;
  content: string;
  type: "text" | "image" | "file";
  seenBy: ObjectId[];
  createdAt?: Date;
  deletedAt?: Date;

  constructor(data: IMessage) {
    if (data._id) this._id = data._id;

    this.conversationId = data.conversationId;
    this.senderId = data.senderId;
    this.content = data.content;
    this.type = data.type;
    this.seenBy = data.seenBy ?? [];

    if (data.createdAt) this.createdAt = data.createdAt;
    if (data.deletedAt) this.deletedAt = data.deletedAt;
  }

  // validate data client gửi lên
  static async sequelize(data: any) {
    const schema = yup.object().shape({
      conversationId: yup.string().required("Thiếu conversationId"),
      content: yup.string().trim().required("Nội dung không được trống"),
      type: yup.string().oneOf(["text", "image", "file"]).default("text"),
    });

    const [error, result] = await to(validateWithYup(schema, data));
    if (error || !result) {
      throw invalidInformation(
        `${where}.validate`,
        "Thông tin message không hợp lệ",
        error
      );
    }

    return result;
  }

  preSave(senderId: ObjectId) {
    if (!this._id) delete this._id;
    this.senderId = senderId;
    this.seenBy = [senderId];
    this.createdAt = new Date();
  }

  preUpdate() {
    return {};
  }
}
