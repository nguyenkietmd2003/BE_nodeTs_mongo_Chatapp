import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { Context } from "../index.js";
import { MessageApp } from "../../app/message.js";
import type { IMessageFilter } from "../../interface/message.js";
import { AppError } from "../../model/error.js";
import { Message } from "../../model/message.js";
import { tryParseJson } from "../../utils/function.js";
import { validatePagination } from "../../utils/validation.js";

const where = "Handlers.Message";

export async function sendMessage(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // senderId can come from req.body.senderId or from auth (req.user)
    const senderId =
      (req.body && req.body.senderId) || (req.headers["x-user-id"] as string);

    if (!senderId) {
      throw new AppError({
        id: `${where}.sendMessage`,
        message: "SenderId không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const payload =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const result = await new MessageApp(ctx).sendMessage(senderId, payload);

    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getPaginate(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { limit = 10, page = 1 } = req.query;
    const filterObject = tryParseJson(req.query.filters);

    const filters: IMessageFilter = {
      ...filterObject,
      limit: Number(limit),
      page: Number(page),
    };

    await validatePagination(filters.page, filters.limit);

    const result = await new MessageApp(ctx).getPaginate(filters);

    res.json(result);
  } catch (err) {
    next(err);
  }
}
