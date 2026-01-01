import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { Context } from "../index.js";
import { ConversationApp } from "../../app/conversation.js";
import type { IConversationFilter } from "../../interface/conversation.js";
import { AppError } from "../../model/error.js";
import { Conversation } from "../../model/conversation.js";
import { isValidId } from "../../utils/validation.js";
import { tryParseJson } from "../../utils/function.js";
import { validatePagination } from "../../utils/validation.js";

const where = "Handlers.Conversation";

export async function createPrivate(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId =
      (req.body && req.body.userId) || (req.headers["x-user-id"] as string);
    const targetUserId = req.body && req.body.targetUserId;

    if (!userId || !targetUserId) {
      throw new AppError({
        id: `${where}.createPrivate`,
        message: "userId hoặc targetUserId không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const result = await new ConversationApp(ctx).createPrivate(
      userId,
      targetUserId
    );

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

    const filters: IConversationFilter = {
      ...filterObject,
      limit: Number(limit),
      page: Number(page),
    };

    await validatePagination(filters.page, filters.limit);

    const result = await new ConversationApp(ctx).getPaginate(filters);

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
    const conversationId = req.params.conversationId as string;

    if (!isValidId(conversationId)) {
      throw new AppError({
        id: `${where}.getDetail`,
        message: "id không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const result = await new ConversationApp(ctx).getById(conversationId);

    res.json(result);
  } catch (err) {
    next(err);
  }
}
