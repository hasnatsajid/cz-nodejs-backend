import { appRouter } from "../../../router.js";
import { fetchProfile, updateProfile } from "../../controllers/user/profile.js";
import { authenticateToken } from "../../middlewares/auth.js";
import { handleMiddlewares } from "../../utils/middlewares.js";

const apiRouter = appRouter({ localPrefix: "/user" });

const middlewares = [authenticateToken];

apiRouter.get("/me", async (req, res) => {
  handleMiddlewares(middlewares, req, res, fetchProfile);
});

apiRouter.put("/me", async (req, res) => {
  handleMiddlewares(middlewares, req, res, updateProfile);
});

// apiRouter.post("/refresh-token", renewRefreshToken);
