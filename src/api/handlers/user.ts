import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { Context } from "../index.js";
import { UserApp } from "../../app/user.js";
import type { IUserFilter } from "../../interface/user.js";
import { AppError } from "../../model/error.js";
import { User } from "../../model/user.js";
import { isValidId } from "../../utils/validation.js";
import { tryParseJson } from "../../utils/function.js";
import { validatePagination } from "../../utils/validation.js";
//

const where = "Handlers.User";

export async function createUser(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await User.sequelize(req.body);

    const result = await new UserApp(ctx).create(data);

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getPagination(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { limit = 10, page = 1, order, sort } = req.query;
    const filterObject = tryParseJson(req.query.filters);

    const filters: IUserFilter = {
      ...filterObject,
      limit: Number(limit),
      page: Number(page),
      order,
      sort,
    };

    await validatePagination(filters.page, filters.limit);

    const result = await new UserApp(ctx).getPaginate(filters);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getAll(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { order, sort } = req.query;
    const filterObject = tryParseJson(req.query.filters);

    const filters: IUserFilter = { ...filterObject, order, sort };

    const result = await new UserApp(ctx).getList(filters);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getDetail(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.params.userId as string;

    if (!isValidId(userId)) {
      throw new AppError({
        id: `${where}.getDetail`,
        message: "id không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const result = await new UserApp(ctx).getById(userId);

    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function updateUser(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.params.userId as string;

    if (!isValidId(userId)) {
      throw new AppError({
        id: `${where}.updateBanner`,
        message: "id không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const data = await User.sequelize(req.body);

    const result = await new UserApp(ctx).update(userId, data);

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.params.userId as string;

    if (!isValidId(userId)) {
      throw new AppError({
        id: `${where}.deleteBanner`,
        message: "id không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const result = await new UserApp(ctx).delete(userId);

    res.json(result);
  } catch (error) {
    next(error);
  }
}
