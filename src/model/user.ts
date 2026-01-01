import type { ObjectId } from "mongodb";
import type { IUser } from "../interface/user.js";
import * as yup from "yup";
import { to } from "await-to-js";
import { invalidInformation, validateWithYup } from "../utils/validation.js";

const where = "model.user";

export class User implements IUser {
  _id?: ObjectId;
  name: string;
  password: string;
  role: "user" | "admin";
  deletedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date | null;

  constructor(data: IUser) {
    if (data._id) {
      this._id = data._id;
    }
    this.name = data.name;
    this.password = data.password;
    this.role = data.role;
    if (data.createdAt !== undefined) {
      this.createdAt = data.createdAt;
    }

    if (data.updatedAt !== undefined) {
      this.updatedAt = data.updatedAt;
    }

    if (data.deletedAt !== undefined) {
      this.deletedAt = data.deletedAt;
    }
  }

  static async sequelize(data: any) {
    console.log(data, "check data sequelize");
    const schema = yup.object().shape({
      name: yup.string().trim().required("Vui lòng nhập tên người dùng"),
      password: yup.string().trim().required("vui lòng nhập mật khẩu"),
      role: yup
        .string()
        .oneOf(["user", "admin"], "Role chỉ được là user hoặc admin")
        .required("Vui lòng chọn role"),
    });

    const [error, result] = await to(validateWithYup(schema, data));
    if (error || !result) {
      throw invalidInformation(
        `${where}.validate`,
        "Thông tin không hợp lệ ",
        error
      );
    }
    return new User(result);
  }

  preSave() {
    if (!this._id) delete this._id;
    if (!this.createdAt) this.createdAt = new Date();
    this.updatedAt = this.createdAt;
  }

  //   preUpdate() {
  //     delete this._id;
  //     delete this.createdAt;
  //     this.updatedAt = new Date();
  //   }
  preUpdate() {
    return {
      updatedAt: new Date(),
    };
  }
}
