import db from "../../../database.js";
import { sendResponse } from "../../../utils/global.js";

export const getWorkspaceBoards = async (req, res) => {
  try {
    const result = await db.query("SELECT NOW()");
    const x = result.json();
  } catch (error) {
    console.log(error);
  }
};

export const getUserWorkspaces = async (req, res) => {
  try {
    const result = await db.query("SELECT * from boards");
    sendResponse(res, 200, "application/json", JSON.stringify(result.rows));
  } catch (error) {
    console.log(error);
  }
};

export const getBoardLists = async (req, res) => {
  try {
    const result = await db.query("SELECT NOW()");
    const x = result.json();
    return res.json(result);
  } catch (error) {
    console.log(error);
  }
};
