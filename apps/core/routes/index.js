import { appRouter } from "../../router.js";
import { imageUploader } from "../controllers/images.js";
import "./convert/image.js";
import "./auth.js";
import "./user/profile.js";

const apiRouter = appRouter({});

apiRouter.post("/upload", imageUploader);
