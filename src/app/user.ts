import { to } from "await-to-js";
import { StatusCodes } from "http-status-codes";
import { ObjectId } from "mongodb";
import type { IUserFilter } from "interface/user.js";
import { AppError } from "../model/error.js";
import { User } from "../model/user.js";
import BaseApp from "./base.js";

const where = "App.user";

export class UserApp extends BaseApp {
  //
  // get panigate
  async getPaginate(filters: IUserFilter) {
    const [error, result] = await to(
      this.getStore()!.user()!.getPaginate(filters)
    );
    if (error) {
      throw new AppError({
        id: `${where}.getPaginate`,
        message: "Lấy danh sách user thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
    return result;
  }

  //
  // get list

  async getList(filter: IUserFilter) {
    const [error, result] = await to(this.getStore()!.user()!.getList(filter));
    if (error) {
      throw new AppError({
        id: `${where}.getList`,
        message: "Lấy danh sách user thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    return result;
  }

  async getById(bannerId: string) {
    const [error, data] = await to(this.getStore()!.user()!.findById(bannerId));

    if (error) {
      throw new AppError({
        id: `${where}.getById`,
        message: "Lấy dữ liệu banner không thành công",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    if (!data) {
      throw new AppError({
        id: `${where}.getById`,
        message: "Banner không có hoặc chưa tồn tại",
        statusCode: StatusCodes.NOT_FOUND,
      });
    }

    return data;
  }

  async create(data: User) {
    try {
      const result = await this.getStore().user()!.createOne(data);

      return result;
    } catch (error: any) {
      throw new AppError({
        id: `${where}.create`,
        message: "Tạo user thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async update(userId: string, data: User) {
    try {
      // const getUser = await this.getById(userId);

      const result = await this.getStore().user()!.updateOne(userId, data);

      return result;
    } catch (error: any) {
      throw new AppError({
        id: `${where}.update`,
        message: "Cập nhật user thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }

  async delete(userId: string) {
    try {
      const result = await this.getStore()
        .user()!
        .baseDelete({ _id: new ObjectId(userId) });
    } catch (error: any) {
      throw new AppError({
        id: `${where}.delete`,
        message: "Cập nhật user thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }
  }
}
