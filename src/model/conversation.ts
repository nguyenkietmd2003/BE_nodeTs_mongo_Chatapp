import type { ObjectId } from "mongodb";
import * as yup from "yup";
import { to } from "await-to-js";
import { invalidInformation, validateWithYup } from "../utils/validation.js";
import type { IConversation } from "../interface/conversation.js";

const where = "model.conversation";

export class Conversation implements IConversation {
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
  deletedAt?: Date;

  constructor(data: IConversation) {
    if (data._id) this._id = data._id;

    this.type = data.type;
    this.members = data.members;

    if (data.lastMessage) this.lastMessage = data.lastMessage;
    if (data.createdAt) this.createdAt = data.createdAt;
    if (data.updatedAt) this.updatedAt = data.updatedAt;
    if (data.deletedAt) this.deletedAt = data.deletedAt;
  }

  // validate khi tạo conversation
  static async sequelize(data: any) {
    const schema = yup.object().shape({
      type: yup
        .string()
        .oneOf(["private", "group"])
        .required("Thiếu loại conversation"),
      members: yup
        .array()
        .of(yup.string())
        .min(2, "Conversation phải có ít nhất 2 user"),
    });

    const [error, result] = await to(validateWithYup(schema, data));
    if (error || !result) {
      throw invalidInformation(
        `${where}.validate`,
        "Thông tin conversation không hợp lệ",
        error
      );
    }

    return result;
  }

  preSave() {
    if (!this._id) delete this._id;
    this.createdAt = new Date();
    this.updatedAt = this.createdAt;
  }

  updateLastMessage(message: {
    content: string;
    senderId: ObjectId;
    createdAt: Date;
  }) {
    this.lastMessage = message;
    this.updatedAt = new Date();
  }

  preUpdate() {
    return {
      updatedAt: new Date(),
    };
  }
}
