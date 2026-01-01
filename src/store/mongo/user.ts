import type { IUser, IUserFilter } from "interface/user.js";
import { BaseStore } from "./base.js";
import { ClientSession, ObjectId, type Db } from "mongodb";
// import { isNumber } from "lodash";
// import { escapeRegExp } from "lodash";
import escapeRegExp from "lodash/escapeRegExp.js";
import isNumber from "lodash/isNumber.js";

import { ESortOrder } from "../../interface/enum.js";
import type { User } from "../../model/user.js";

///

///
export class MongoUser extends BaseStore<IUser> {
  constructor(db: Db) {
    super(db, "user");
  }

  private getQuery(filters: IUserFilter) {
    const condition: Record<string, any> = { deletedAt: null }; // khoi tao condition
    const sort: Record<string, -1 | 1> = {}; // khoi tao sort
    const paginate = {
      limit: 0,
      skip: 0,
      page: 0,
      hasPaginate: 0,
    }; // khoi tao panigate
    if (filters.keyword) {
      const regex = new RegExp(escapeRegExp(filters.keyword), "i");
      condition.$or = [{ name: { regex: regex } }];
    }
    if (typeof filters.isOngoing === "boolean") {
      condition.isOngoing = filters.isOngoing;
    }
    // check Array ton tai khong  ==> convert ID thanh objectID
    if (Array.isArray(filters.ids) && filters.ids.length) {
      condition._id = {
        $in: filters.ids.map((id) =>
          ObjectId.isValid(id) ? new ObjectId(id) : id
        ),
      };
    }
    if (filters.sort && filters.order) {
      sort[filters.sort] = filters.order === ESortOrder.Asc ? 1 : -1;
    } else {
      sort.createdAt = -1;
    }

    if (isNumber(filters.page) && isNumber(filters.limit)) {
      paginate.skip = (filters.page - 1) * filters.limit;
      paginate.limit = filters.limit;
      paginate.page = filters.page;
      paginate.hasPaginate = filters.page;
    }
    return { condition, sort, paginate };
  }

  async getPaginate(filters: IUserFilter) {
    const { condition, sort, paginate } = this.getQuery(filters);
    const result = await this.collection
      .aggregate<{
        data: IUser;
        pageInfo: Array<{ count: number }>;
      }>([
        {
          $match: condition,
        },
        {
          $sort: sort,
        },
        {
          $facet: {
            data: [
              { $skip: paginate.limit * (paginate.page - 1) },
              { $limit: paginate.limit },
            ],
            pageInfo: [{ $count: "count" }],
          },
        },
      ])
      .next();
    const data = result?.data ?? [];
    const totalData = result?.pageInfo[0]?.count ?? 0;

    return {
      data,
      totalData,
      pagination: {
        limit: paginate.limit,
        page: paginate.page,
        totalPages: Math.ceil(totalData / paginate.limit),
        totalItems: totalData,
      },
    };
  }
  async getList(filters: IUserFilter) {
    const { condition } = this.getQuery(filters);
    return this.collection.find<IUser>(condition).sort({ order: 1 }).toArray();
  }
  async getOne(filters: IUserFilter) {
    const { condition } = this.getQuery(filters);
    return this.collection.findOne<IUser>(condition);
  }
  async createOne(data: User, session?: ClientSession) {
    data.preSave();
    if (session !== undefined) {
      const result = await this.collection.insertOne({ ...data }, { session });
      data._id = result.insertedId;
      return data;
    } else {
      const result = await this.collection.insertOne({ ...data });
      data._id = result.insertedId;
      return data;
    }
  }

  async updateOne(id: string, data: User, session?: ClientSession) {
    data.preUpdate();
    if (session !== undefined) {
      await this.baseUpdate(
        { _id: new ObjectId(id) },
        { $set: data },
        { session }
      );
    } else {
      await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data });
    }
    data._id = new ObjectId(id);
    return data;
  }
}
