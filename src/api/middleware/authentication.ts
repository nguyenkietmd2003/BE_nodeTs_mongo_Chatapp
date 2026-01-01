import type { Context } from "api/index.js";
import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { AppError } from "../../model/error.js";

declare module "express" {
  export interface Request {
    user?: any;
    typeUser?: string;
  }
}

export const authentication = (type: "user" | "admin" | "all") => {
  //
  //
  const middleware = async (
    ctx: Context,
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    //
    try {
      const authorization = req.headers.authorization as string;
      if (!authorization) {
        return next(
          new AppError({
            id: "middleware.authentication",
            message: "Access Token không hợp lệ",
            statusCode: StatusCodes.UNAUTHORIZED,
            detail: "Invalid access token",
          })
        );
      }

      next();

      //
    } catch (error) {}
  };
};
