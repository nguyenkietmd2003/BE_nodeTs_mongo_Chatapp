import type { Iconfig } from "../interface/config.js";
import dotenv from "dotenv";

dotenv.config();
export const config: Iconfig = {
  serviceSettings: {
    serviceName: process.env.SERVICE_NAME || "NodeAPI",
    httpPort: parseInt(process.env.PORT || "9000", 10),
  },
  mongoSettings: {
    mongoUri: process.env.MONGO_HOST || "",
    mongoDatabase: process.env.MONGO_DATABASE || "",
    mongoUsername: process.env.MONGO_USERNAME || "",
    mongoPassword: process.env.MONGO_PASSWORD || "",
  },
  loggerSettings: {
    serviceName: process.env.SERVICE_NAME || "nodeapi",
    maxSize: process.env.LOG_SIZE || "25m",
    maxRotate: Number(process.env.LOG_ROTATE) || "30d",
    level: process.env.LOG_LEVEL || "info",
    dirpath: process.env.LOG_FOLDER || "./logs",
    transport: process.env.LOG_TRANSPORT === "all" ? "all" : "file",
  },
};
