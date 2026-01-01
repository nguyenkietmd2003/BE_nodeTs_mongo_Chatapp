import type { IMessage, IMessageFilter } from "interface/message.js";
import { BaseStore } from "./base.js";
import { ClientSession, ObjectId, type Db } from "mongodb";
import isNumber from "lodash/isNumber.js";

export class MongoMessage extends BaseStore<IMessage> {
  constructor(db: Db) {
    super(db, "message");
  }

  private getQuery(filters: IMessageFilter) {
    const condition: Record<string, any> = { deletedAt: null };
    const sort: Record<string, -1 | 1> = {};
    const paginate = {
      limit: 0,
      skip: 0,
      page: 0,
      hasPaginate: 0,
    };

    // message BẮT BUỘC thuộc 1 conversation
    if (filters.conversationId) {
      condition.conversationId = new ObjectId(filters.conversationId);
    }

    // filter theo danh sách id
    if (Array.isArray(filters.ids) && filters.ids.length) {
      condition._id = {
        $in: filters.ids.map((id) =>
          ObjectId.isValid(id) ? new ObjectId(id) : id
        ),
      };
    }

    // message luôn sort theo thời gian
    sort.createdAt = -1;

    // paginate (scroll chat)
    if (isNumber(filters.page) && isNumber(filters.limit)) {
      paginate.skip = (filters.page - 1) * filters.limit;
      paginate.limit = filters.limit;
      paginate.page = filters.page;
      paginate.hasPaginate = filters.page;
    }

    return { condition, sort, paginate };
  }

  // load lịch sử chat
  async getPaginate(filters: IMessageFilter) {
    const { condition, sort, paginate } = this.getQuery(filters);

    const result = await this.collection
      .aggregate<{
        data: IMessage[];
        pageInfo: Array<{ count: number }>;
      }>([
        { $match: condition },
        { $sort: sort },
        {
          $facet: {
            data: [
              { $skip: paginate.skip },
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

  // lấy tất cả message của conversation (ít dùng)
  async getList(filters: IMessageFilter) {
    const { condition, sort } = this.getQuery(filters);
    return this.collection.find<IMessage>(condition).sort(sort).toArray();
  }

  async getOne(filters: IMessageFilter) {
    const { condition } = this.getQuery(filters);
    return this.collection.findOne<IMessage>(condition);
  }

  // tạo message mới
  async createOne(data: IMessage, session?: ClientSession) {
    data.createdAt = new Date();
    data.seenBy = data.seenBy ?? [];

    if (session) {
      const result = await this.collection.insertOne({ ...data }, { session });
      data._id = result.insertedId;
      return data;
    } else {
      const result = await this.collection.insertOne({ ...data });
      data._id = result.insertedId;
      return data;
    }
  }

  // update message (vd: seenBy)
  async updateOne(id: string, data: Partial<IMessage>, session?: ClientSession) {
    if (session) {
      await this.baseUpdate(
        { _id: new ObjectId(id) },
        { $set: data },
        { session }
      );
    } else {
      await this.baseUpdate(
        { _id: new ObjectId(id) },
        { $set: data }
      );
    }

    return { ...data, _id: new ObjectId(id) };
  }
}
