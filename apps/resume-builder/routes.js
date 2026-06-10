import { appRouter, routes } from "../router.js";
import { cvGenerator } from "./controllers.js";

const apiRouter = appRouter({ localPrefix: "/cv-builder" });

apiRouter.post("/generate-cv", cvGenerator);
