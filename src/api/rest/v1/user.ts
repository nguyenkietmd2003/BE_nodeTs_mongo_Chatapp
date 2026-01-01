import { API } from "../../index.js";
import * as handlers from "../../handlers/user.js";
import { authentication } from "../../middleware/authentication.js";
import { authorization } from "../../middleware/authorization.js";
import { EPermissions } from "../../../interface/enum.js";

export function initUser(api: API) {
  api.baseRouter.users.get("/", api.handler(handlers.getAll));
  api.baseRouter.users.get("/:bannerId", api.handler(handlers.getDetail));
  api.baseRouter.users.post(
    "/",
    // api.handler(authentication('admin')),
    // api.handler(authorization([EPermissions.THIRD_PARTY_EVENT_MANAGER])),
    api.handler(handlers.createUser)
  );

  api.baseRouter.users.put(
    "/:userId",
    // api.handler(authentication('admin')),
    // api.handler(authorization([EPermissions.THIRD_PARTY_EVENT_MANAGER])),
    api.handler(handlers.updateUser)
  );
  api.baseRouter.users.delete(
    "/:userId",
    // api.handler(authentication('admin')),
    // api.handler(authorization([EPermissions.THIRD_PARTY_EVENT_MANAGER])),
    api.handler(handlers.deleteUser)
  );
}
