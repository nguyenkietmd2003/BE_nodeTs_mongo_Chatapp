import { API } from "../../index.js";
import * as handlers from "../../handlers/message.js";

export function initMessage(api: API) {
  api.baseRouter.messages.get("./", api.handler(handlers.getPaginate));
  api.baseRouter.messages.post("/", api.handler(handlers.sendMessage));
}
