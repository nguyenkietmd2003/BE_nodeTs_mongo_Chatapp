import { to } from "await-to-js";
import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { isArray, isString } from "lodash";

import type { Context } from "../index.js";
import { AppError } from "../../model/error.js";
import { removeFileLocal } from "../../utils/function.js";

const where = "upload";

export async function uploadFile(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file?.path) {
      throw new AppError({
        id: `${where}.uploadFile`,
        message: "upload file thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const [error, data] = await to(ctx.getDirectus().uploadFile(req.file));

    if (error || !data?.path) {
      throw new AppError({
        id: `${where}.uploadFile`,
        message: "upload file thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    res.json({ data });
  } catch (error) {
    next(error);
  } finally {
    if (req.file?.path) removeFileLocal(req.file.path);
  }
}

export async function uploadFiles(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const files = isArray(req.files) ? req.files : [];

    if (!files.length) {
      throw new AppError({
        id: `${where}.uploadFile`,
        message: "upload file thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const [error, data] = await to(
      Promise.all(files.map((file) => ctx.getDirectus().uploadFile(file)))
    );

    if (error || !data) {
      throw new AppError({
        id: `${where}.uploadFile`,
        message: "upload file thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    res.json(data);
  } catch (error) {
    next(error);
  } finally {
    if (req.file?.path) removeFileLocal(req.file.path);
  }
}

export async function importFile(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { url, folder } = req.body;

    if (!url || !folder || !isString(url) || !isString(folder)) {
      throw new AppError({
        id: `${where}.importFile`,
        message: "Dữ liệu không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const [error, data] = await to(ctx.getDirectus().importFile(url, folder));

    if (error || !data?.path) {
      throw new AppError({
        id: `${where}.importFile`,
        message: "upload file thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    res.json({ data });
  } catch (error) {
    next(error);
  } finally {
    if (req.file?.path) removeFileLocal(req.file.path);
  }
}

export async function patchFile(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const fileId = req.params.fileId;

    if (!fileId) {
      throw new AppError({
        id: `${where}.patchFile`,
        message: "Vui lòng gửi file id",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    if (!req.file?.path) {
      throw new AppError({
        id: `${where}.patchFile`,
        message: "upload file thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    const [error, data] = await to(
      ctx.getDirectus().patchFile(fileId, req.file)
    );

    if (error || !data?.path) {
      throw new AppError({
        id: `${where}.patchFile`,
        message: "upload file thất bại",
        statusCode: StatusCodes.BAD_REQUEST,
        detail: error,
      });
    }

    res.json({ data });
  } catch (error) {
    next(error);
  } finally {
    if (req.file?.path) removeFileLocal(req.file.path);
  }
}

export async function removeFile(
  ctx: Context,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const paths = req.body.paths;

    if (!Array.isArray(paths) || !paths.length) {
      throw new AppError({
        id: `${where}.removeFile`,
        message: "dường dẫn không hợp lệ",
        statusCode: StatusCodes.BAD_REQUEST,
      });
    }

    paths.forEach((path) => {
      if (!isString(path) || !path) {
        throw new AppError({
          id: `${where}.removeFile`,
          message: "dường dẫn không hợp lệ",
          statusCode: StatusCodes.BAD_REQUEST,
        });
      }
    });

    await ctx.getDirectus().deleteByPaths(paths);

    res.json("ok");
  } catch (error) {
    next(error);
  }
}
