import type {
  IConversation,
  IConversationFilter,
} from "interface/conversation.js";
import { BaseStore } from "./base.js";
import { ClientSession, ObjectId, type Db } from "mongodb";
import isNumber from "lodash/isNumber.js";

export class MongoConversation extends BaseStore<IConversation> {
  constructor(db: Db) {
    super(db, "conversation");
  }

  private getQuery(filters: IConversationFilter) {
    const condition: Record<string, any> = { deletedAt: null };
    const sort: Record<string, -1 | 1> = {};
    const paginate = {
      limit: 0,
      skip: 0,
      page: 0,
      hasPaginate: 0,
    };

    // load conversation của user
    if (filters.userId) {
      condition.members = new ObjectId(filters.userId);
    }

    // filter theo type
    if (filters.type) {
      condition.type = filters.type;
    }

    // filter theo danh sách id
    if (Array.isArray(filters.ids) && filters.ids.length) {
      condition._id = {
        $in: filters.ids.map((id) =>
          ObjectId.isValid(id) ? new ObjectId(id) : id
        ),
      };
    }

    // sort theo tin mới nhất
    sort.updatedAt = -1;

    // paginate list chat
    if (isNumber(filters.page) && isNumber(filters.limit)) {
      paginate.skip = (filters.page - 1) * filters.limit;
      paginate.limit = filters.limit;
      paginate.page = filters.page;
      paginate.hasPaginate = filters.page;
    }

    return { condition, sort, paginate };
  }

  // load list chat của user
  async getPaginate(filters: IConversationFilter) {
    const { condition, sort, paginate } = this.getQuery(filters);

    const result = await this.collection
      .aggregate<{
        data: IConversation[];
        pageInfo: Array<{ count: number }>;
      }>([
        { $match: condition },
        { $sort: sort },
        {
          $facet: {
            data: [{ $skip: paginate.skip }, { $limit: paginate.limit }],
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

  async getOne(filters: IConversationFilter) {
    const { condition } = this.getQuery(filters);
    return this.collection.findOne<IConversation>(condition);
  }

  // tạo conversation mới
  async createOne(data: IConversation, session?: ClientSession) {
    data.createdAt = new Date();
    data.updatedAt = new Date();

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

  // update conversation (lastMessage, updatedAt)
  async updateOne(
    id: string,
    data: Partial<IConversation>,
    session?: ClientSession
  ) {
    data.updatedAt = new Date();

    if (session) {
      await this.baseUpdate(
        { _id: new ObjectId(id) },
        { $set: data },
        { session }
      );
    } else {
      await this.baseUpdate({ _id: new ObjectId(id) }, { $set: data });
    }

    return { ...data, _id: new ObjectId(id) };
  }

  // tìm conversation 1–1 giữa 2 user (RẤT QUAN TRỌNG)
  async findPrivateConversation(userA: string, userB: string) {
    return this.collection.findOne<IConversation>({
      type: "private",
      members: {
        $all: [new ObjectId(userA), new ObjectId(userB)],
      },
      deletedAt: null,
    });
  }
}
