import {
  Collection,
  Db,
  type DeleteOptions,
  type Document,
  type Filter,
  type FindOptions,
  type MatchKeysAndValues,
  ObjectId,
  type UpdateFilter,
  type UpdateOptions,
} from "mongodb";

export class BaseStore<T extends Document> {
  collection: Collection<T>;
  //
  //
  constructor(db: Db, collectionName: string) {
    this.collection = db.collection<T>(collectionName);
  }
  //
  //
  // nhận mảng [] chuyển thành object {} lọc bỏ id và các giá trị nào undefined
  // chuẩn bị data trước khi update
  preSet(data: MatchKeysAndValues<T>) {
    const { _id, ...doc } = data;
    return Object.fromEntries(
      Object.entries(doc).filter(([, value]) => value !== undefined)
    ) as MatchKeysAndValues<T>;
  }
  // đếm tài liệu dựa trên bộ lọc
  async countDocuments(filters: Filter<T> = {}) {
    return this.collection.countDocuments(filters);
  }

  // FIND
  //
  //

  async findById<Type extends object = T>(
    id: string | ObjectId,
    projection: Partial<Record<keyof Type, any>> = {},
    options: FindOptions = {}
  ): Promise<Type | null> {
    return this.collection.findOne<Type>(
      { _id: new ObjectId(id) } as Filter<T>,
      {
        projection,
        ...options,
      }
    );
  }

  async find<Type extends object = T>(
    filters: Filter<T> = {},
    projection: Partial<Record<keyof Type, any>> = {},
    options: FindOptions = {}
  ): Promise<Type[]> {
    return this.collection
      .find<Type>(filters, { projection, ...options })
      .toArray();
  }

  async findOne<Type extends object = T>(
    filters: Filter<T> = {},
    projection: Partial<Record<keyof Type, any>> = {}
  ): Promise<Type | null> {
    return this.collection.findOne<Type>(filters, { projection });
  }

  ///
  //
  //UPDATE

  async baseUpdate(
    filters: Filter<T>,
    update: UpdateFilter<T>,
    options?: UpdateOptions
  ): Promise<void> {
    if (update.$set) {
      update.$set = this.preSet(update.$set);
    }
    await this.collection.updateOne(filters, update, options);
  }

  async baseUpdateMany(
    filters: Filter<T>,
    update: UpdateFilter<T>,
    options?: UpdateOptions
  ): Promise<void> {
    if (update.$set) {
      update.$set = this.preSet(update.$set);
    }
    await this.collection.updateMany(filters, update, options);
  }

  ///
  ///
  ///
  /// DELETE
  async baseDelete(filters: Filter<T>, options?: DeleteOptions): Promise<void> {
    await this.collection.deleteOne(filters, options);
  }
  async baseDeleteMany(
    filters: Filter<T>,
    options?: DeleteOptions
  ): Promise<void> {
    await this.collection.deleteOne(filters, options);
  }
}
