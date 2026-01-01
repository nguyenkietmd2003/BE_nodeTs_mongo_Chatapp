import { ClientSession, Db, MongoClient } from "mongodb";
import type { Iconfig, IMongoSettings } from "interface/config.js";
import { to } from "await-to-js";
import { MongoUser } from "./mongo/user.js";
import { logger } from "../logger/index.js";
import { MongoMessage } from "./mongo/message.js";
import { MongoConversation } from "./mongo/conversation.js";
const DB_PING_ATTEMPTS = 5;
const DB_PING_TIMEOUT_SECS = 10;

class MongoStores {
  clientSession?: ClientSession;
  user?: MongoUser;
  message?: MongoMessage;
  conversation?: MongoConversation;
}

export default class MongoStore {
  private static instance: MongoStore;
  client: MongoClient;
  config: IMongoSettings;
  stores: MongoStores;
  db?: Db;

  private constructor(mongoConfig: IMongoSettings) {
    this.config = mongoConfig;

    (this.client = new MongoClient(`mongodb://${this.config.mongoUri}`)),
      {
        // auth: {username: this.config.mongoUsername , password: this.config.mongoPassword}
      };
    this.stores = new MongoStores();
  }
  static async getInstance(config: Iconfig) {
    if (!this.instance) {
      this.instance = new MongoStore(config.mongoSettings);
      await this.instance.startDB();
    }
    return this.instance;
  }

  ///
  ///
  ///
  ///

  setupDB = async () => {
    for (let i = 0; i < DB_PING_ATTEMPTS; i++) {
      const [error] = await to(this.client.connect());
      if (!error) {
        logger.info("Setting store success!");
        this.db = this.client.db(this.config.mongoDatabase);
        await this.db.command({ ping: 1 });
        break;
      }
      if (i === DB_PING_ATTEMPTS - 1) {
        throw error;
      }
      //logger (Connect Database fail at time  )
      // await DelayFunction
    }
  };

  startDB = async () => {
    await this.setupDB();

    if (this.db) {
      this.stores.user = new MongoUser(this.db);
      this.stores.message = new MongoMessage(this.db);
      this.stores.conversation = new MongoConversation(this.db);
      // await this.db.createCollection("users");
    }
  };

  closeDB = async () => {
    if (this.client) {
      await this.client.close();
    }
  };

  ///
  ///
  ///

  startSession = () => {
    const session = this.client.startSession();
    session.startTransaction();
    return session;
  };

  endSession = async (session: ClientSession) => {
    await session.commitTransaction();
    session.endSession();
  };

  abortSession = async (session: ClientSession) => {
    if (!session) return;
    await session.abortTransaction();
    session.endSession();
  };

  //
  //
  //

  dropDatabase = async () => {
    await this.db?.dropDatabase();
  };

  database = () => this.db;

  // check ivalid collection
  user() {
    if (!this.stores.user) {
      console.log("User Stores is not setup yet");
    }
    return this.stores.user;
  }
  message() {
    if (!this.stores.message) {
      console.log("message Stores is not setup yet");
    }
    return this.stores.message;
  }
  conversation() {
    if (!this.stores.conversation) {
      console.log("Conversation Stores is not setup yet");
    }
    return this.stores.conversation;
  }
}
