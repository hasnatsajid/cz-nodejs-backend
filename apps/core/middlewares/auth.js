// authMiddleware.js
import jwt from "jsonwebtoken";
import config from "../config.js";
import { parseCookies } from "../utils/cookies.js";

export const authenticateToken = (req, res, next) => {
  // For Bearer tokens
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  // For cookie tokens
  const cookies = parseCookies(req.headers.cookie);
  const accessToken = cookies["accessToken"];

  if (accessToken == null) {
    res.writeHead(401, {
      "Content-Type": "application/json",
    });
    return res.end(JSON.stringify({ message: "Unauthorized" }));
  }

  jwt.verify(accessToken, config.accessTokenSecret, (err, user) => {
    if (err) {
      if (err.name === "TokenExpiredError") {
        res.writeHead(401, {
          "Content-Type": "application/json",
        });
        return res.end(JSON.stringify({ message: "Token expired" }));
      }

      res.writeHead(403, {
        "Content-Type": "application/json",
      });
      return res.end(JSON.stringify({ message: "Forbidden" }));
    }

    req.user = user;

    next();
  });
};

// export const authenticateToken = (token) => {
//   if (!token) {
//     throw new Error("Access token is required");
//   }

//   try {
//     const user = jwt.verify(token, config.accessTokenSecret);
//     return user;
//   } catch (err) {
//     throw new Error("Invalid access token");
//   }
// };
