import { config } from "./config/index.js";
import { Server } from "./server/index.js";

async function main() {
  const server = new Server(config);

  const shutdown = (reason?: any) => {
    console.log("server shutdow", { reason });
  };
  //   process.on()

  try {
    await server.setup();
    await server.start();
  } catch (error) {
    shutdown(error);
  }
}

main();
