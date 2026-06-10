import { appRouter } from "../../../router.js";
import {
  convertImage,
  downloadImage,
} from "../../controllers/convert/images.js";

const apiRouter = appRouter({});

apiRouter.get("/image/download/:imageName", downloadImage);
apiRouter.post("/convert/image", convertImage);
