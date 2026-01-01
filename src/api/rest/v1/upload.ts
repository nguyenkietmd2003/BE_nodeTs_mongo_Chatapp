import { API } from "../../index.js";
import * as handlers from "../../handlers/upload.js";
import { multerUploadImage, multerUploadVideo } from "../../middleware/multer.js";

export function initUpload(api: API) {
  api.baseRouter.uploads.post(
    "/image",
    multerUploadImage.single("file"),
    api.handler(handlers.uploadFile)
  );
  api.baseRouter.uploads.post(
    "/video",
    multerUploadVideo.single("file"),
    api.handler(handlers.uploadFile)
  );
  api.baseRouter.uploads.post(
    "/images",
    multerUploadImage.array("files"),
    api.handler(handlers.uploadFiles)
  );
  api.baseRouter.uploads.post(
    "/import",
    api.handler(handlers.importFile)
  );
}
