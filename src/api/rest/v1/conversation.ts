import { API } from "../../index.js";
import * as handlers from "../../handlers/conversation.js";

export function initConversation(api: API) {
  api.baseRouter.conversations.get("./", api.handler(handlers.getPaginate));
  api.baseRouter.conversations.get(
    "/:conversationId",
    api.handler(handlers.getDetail)
  );
  api.baseRouter.conversations.post(
    "/private",
    api.handler(handlers.createPrivate)
  );
}
