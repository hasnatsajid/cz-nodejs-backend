import { appRouter } from "../../router.js";
import {
  getBoardLists,
  getUserWorkspaces,
  getWorkspaceBoards,
} from "../controllers/board.js";

const apiRouter = appRouter({ localPrefix: "/trello" });

apiRouter.get("/users/:id/workspaces", getUserWorkspaces);
apiRouter.get("/workspace/:id/boards", getWorkspaceBoards);
apiRouter.get("/board/:id/lists", getBoardLists);
