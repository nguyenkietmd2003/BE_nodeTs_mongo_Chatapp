export interface IServiceSettings {
  serviceName: string;
  httpPort: number;
}

export interface IMongoSettings {
  mongoUri: string;
  mongoDatabase: string;
  mongoUsername: string;
  mongoPassword: string;
}
export interface ILoggerSettings {
  serviceName: string;
  maxSize: string;
  maxRotate: number | string;
  dirpath: string;
  level: string;
  transport: "file" | "all";
}

export interface IDirectusSettings {
  folderCode: string;
  directusHost: string;
  staticToken: string;
}

export interface Iconfig {
  serviceSettings: IServiceSettings;
  mongoSettings: IMongoSettings;
  loggerSettings: ILoggerSettings;
  directus: IDirectusSettings;
}
