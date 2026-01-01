import { ObjectId } from "mongodb";
import type { ESortOrder } from "./enum.js";

export interface IUser {
  _id?: ObjectId;
  name: string;
  password: string;
  role: "user" | "admin";
  deletedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date | null;
}

export interface IUserFilter {
  keyword?: string;
  ids?: string[];
  isOngoing?: boolean;
  page?: number;
  limit?: number;
  sort?: string;
  order?: ESortOrder;
}
