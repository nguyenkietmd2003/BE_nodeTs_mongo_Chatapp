import express, { Router, type ErrorRequestHandler } from "express";
import http from "http";
import cors from "cors";
import type { Iconfig } from "../interface/config.js";
import MongoStore from "../store/index.js";
import { API } from "../api/index.js";
import { AppError } from "../model/error.js";
import { DirectusService } from "../services/direstus/index.js";

export class Server {
  private httpServer: http.Server;
  private config: Iconfig;
  private store?: MongoStore;
  private api?: API;
  private directus?: DirectusService;
  rootRouter: Router;

  // constructor
  constructor(config: Iconfig) {
    this.httpServer = http.createServer();
    this.config = config;
    this.rootRouter = Router();
  }
  // config express & setup database

  setup = async () => {
    const app = express();
    this.store = await MongoStore.getInstance(this.config);
    this.directus = new DirectusService(this.config.directus);
    //
    this.api = new API(this);
    this.api.setup();

    app.use(cors());
    app.use(express.json({ limit: "50mb" }));
    app.use(express.urlencoded({ extended: true, limit: "50mb" }));
    // app.use(express.text());
    app.use(this.rootRouter);
    // Error handler middleware
    const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
      if (err instanceof AppError) {
        res.status(err.statusCode).json({
          id: err.id,
          message: err.message,
          statusCode: err.statusCode,
          detail: err.detail,
          errors: err.errors,
          params: err.params,
        });
      } else {
        res.status(500).json({
          id: "server.error",
          message: "Internal server error",
          statusCode: 500,
          detail: err instanceof Error ? err.message : String(err),
        });
      }
    };
    app.use(errorHandler);

    this.httpServer.addListener("request", app);
    //
    // app.use(helmet());
    // app.use(morgan('dev'));
    // app.disable('x-powered-by');
    // app.use(i18n.init);

    // app.use(this.config.serviceSettings.apiPrefix, this.rootRouter);
    // app.use('*', this.handleNotfound);
    // app.use(this.handleError);
  };

  start = async () => {
    if (!this.httpServer.listening) {
      this.httpServer.listen(this.config.serviceSettings.httpPort, () => {
        console.log(
          `HTTP server is running at port ${this.config.serviceSettings.httpPort}`
        );
      });
    }
  };
  stop = async () => {
    if (this.httpServer.listening) {
      this.httpServer.close();
    }

    await this.store?.closeDB();
  };

  //
  getConfig = () => this.config;

  getStore = () => {
    if (!this.store) throw new Error("Store is not setup yet");
    return this.store;
  };

  getDirectus = () => {
    if (!this.directus) throw new Error("DirectusService is not setup yet");
    return this.directus;
  };

  //
  //
  //
}
