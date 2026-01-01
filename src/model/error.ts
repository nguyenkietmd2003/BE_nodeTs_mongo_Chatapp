import { StatusCodes } from "http-status-codes";
// import { isEmpty } from "lodash";
import type { IErrors } from "../interface/error.js";
import { ErrNotFound } from "../store/errors.js";

export class AppError {
  id: string;
  message: string;
  statusCode: number;
  detail?: any;
  errors?: IErrors;
  params?: Record<string, any>;

  //
  //
  constructor(data: {
    id: string;
    message: string;
    statusCode: number;
    detail?: any;
    errors?: IErrors;
    params?: Record<string, any>;
  }) {
    this.id = data.id;
    this.message = data.message;
    this.statusCode = data.statusCode;
    this.detail = data.detail;
    if (data.errors !== undefined) {
      this.errors = data.errors;
    }

    if (data.params !== undefined) {
      this.params = data.params;
    }
  }

  //
  //

  toNotFound(err: any, message?: string) {
    if (err instanceof ErrNotFound) {
      this.message = message || this.message;
      this.statusCode = StatusCodes.NOT_FOUND;
    } else {
      this.errors = err;
    }
    return this;
  }

  //
}
