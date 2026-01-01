import {
  type Request,
  type Response,
  type NextFunction,
  Router,
} from "express";
import type { Server } from "server/index.js";
import * as apiV1 from "./rest/v1/index.js";
import { logger } from "../logger/index.js";

//
//
export type Context = Server;
class BaseRoutes {
  private root: Router;
  private v1: Router = Router();

  users: Router = Router();
  messages: Router = Router();
  conversations: Router = Router();
  uploads: Router = Router();

  constructor(rootRouter: Router) {
    this.root = rootRouter;
    this.root.use("/v1", this.v1);
    this.v1.use("/user", this.users);
    this.v1.use("/message", this.messages);
    this.v1.use("/conversation", this.conversations);
    this.v1.use("/upload", this.uploads);
  }
}

export class API {
  baseRouter: BaseRoutes;
  server: Server;

  constructor(server: Server) {
    this.server = server;
    this.baseRouter = new BaseRoutes(server.rootRouter);
  }

  setup = () => {
    apiV1.initUser(this);
    apiV1.initMessage(this);
    apiV1.initConversation(this);
    apiV1.initUpload(this);
    // if (typeof apiV1.initMessage === "function") apiV1.initMessage(this);
    // if (typeof apiV1.initConversation === "function")
    //   apiV1.initConversation(this);

    logger.info("Set up api success!");
  };

  handler = (
    h: (
      ctx: Context,
      r: Request<any, any, any, any>,
      w: Response,
      n: NextFunction
    ) => void
  ) => {
    return (req: Request, res: Response, next: NextFunction) => {
      h(this.server, req, res, next);
    };
  };
}
