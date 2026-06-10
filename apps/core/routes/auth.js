import { getRequestData } from "../../../utils/global.js";
import { appRouter } from "../../router.js";
import {
  enable2fa,
  loginUser,
  protectedUser,
  registerUser,
  renewAuthTokens,
  verify2fa,
} from "../controllers/auth.js";
import { authenticateToken } from "../middlewares/auth.js";
import { handleMiddlewares } from "../utils/middlewares.js";

const apiRouter = appRouter({ localPrefix: "/authx" });

const middlewares = [authenticateToken];

apiRouter.post("/signup", registerUser);

apiRouter.post("/login", loginUser);

apiRouter.get("/protected", async (req, res) => {
  handleMiddlewares(middlewares, req, res, protectedUser);
});

apiRouter.post("/renew-auth-tokens", renewAuthTokens);

apiRouter.post("/enable-2fa", enable2fa);

apiRouter.post("/verify-2fa", verify2fa);
