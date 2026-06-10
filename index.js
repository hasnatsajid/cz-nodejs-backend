import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";
import "./apps/core/routes/index.js";
import "./apps/prj-mngmt/routes/index.js";
import "./apps/resume-builder/routes.js";
import "./apps/realestate/routes/index.js";
import { handleApiRequest } from "./apps/router.js";

const PORT = process.env.PORT;

const MIME_TYPES = {
  default: "application/octet-stream",
  html: "text/html; charset=UTF-8",
  js: "application/javascript",
  css: "text/css",
  json: "application/json",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  tiff: "image/tiff",
  bmp: "image/bmp",
  gif: "image/gif",
  ico: "image/x-icon",
  svg: "image/svg+xml",
  txt: "text/plain",
};

const ALLOWED_ORIGINS = ["http://localhost:3000", "https://circumz.com"];

const setCORSHeaders = (req, res) => {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS"
    );
    // res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
  }

  // if (req.method === "OPTIONS") {
  //   res.writeHead(204); // No Content
  //   res.end();
  //   return; // Ensure no further code executes for OPTIONS requests
  // }
};

const STATIC_PATH = path.join(process.cwd(), "public");

const toBool = [() => true, () => false];

const prepareFile = async (url) => {
  const paths = [STATIC_PATH, url];
  if (url === "/") paths.push("index.html");
  const filePath = path.join(...paths);
  const pathTraversal = !filePath.startsWith(STATIC_PATH);
  const exists = await fs.promises.access(filePath).then(...toBool);
  const found = !pathTraversal && exists;
  const streamPath = found ? filePath : STATIC_PATH + "/404.html";
  const ext = path.extname(streamPath).substring(1).toLowerCase();
  const stream = fs.createReadStream(streamPath);

  return { found, ext, stream };
};

http
  .createServer(async (req, res) => {
    setCORSHeaders(req, res);

    const pathname = req.url;

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }

    if (pathname.startsWith("/api")) {
      await handleApiRequest(req, res);
    } else {
      const file = await prepareFile(req.url);
      const statusCode = file.found ? 200 : 404;
      const mimeType = MIME_TYPES[file.ext] || MIME_TYPES.default;
      res.writeHead(statusCode, { "Content-Type": mimeType });
      file.stream.pipe(res);

      // Generating log entry
      const ip = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
      console.log(
        `${new Date().toLocaleString("en-US", { timeZone: "UTC" })} --- ${
          ip.startsWith("::ffff:") ? ip.split("::ffff:")[1] : ip
        } ${req.method} ${req.url} ${statusCode}`
      );
    }
  })
  .listen(PORT);

console.log(`Server running at http://localhost:${PORT}`);
