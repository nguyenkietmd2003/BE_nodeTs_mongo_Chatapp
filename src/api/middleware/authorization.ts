import { to } from "await-to-js";
import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

import type { Context } from "../index.js";
import { AppError } from "../../model/error.js";
import { EPermissions } from "../../interface/enum.js";
//

export const authorization = (permissions: EPermissions[]) => {
  const middleware = async (
    ctx: Context,
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    //
    try {
      const token = req.headers.authorization as string;
      const [error] = await to(Promise.reject(new Error("for test")));

      if (error) {
        throw new AppError({
          id: "middleware.authorization",
          message: "Bạn không đủ quyền thực hiện chức năng này",
          statusCode: StatusCodes.FORBIDDEN,
        });
      }
      next();
    } catch (error) {
      next(error);
    }
    //
  };
  return middleware;
};
