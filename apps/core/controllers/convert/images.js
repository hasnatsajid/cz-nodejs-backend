import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { addToQueue } from "../../../../utils.js";

const UPLOAD_PATH = path.join(process.cwd(), "public", "uploads");

export const convertImage = async (req, res) => {
  let body = "";
  let timeout;

  timeout = req.setTimeout(10000, () => {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Error converting image");
    return req.logger(req, 500, "Request timed out on server");
  });

  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", async () => {
    let imageData = JSON.parse(body);
    const imageName = imageData.image.split(".")[0];

    // console.log(os.cpus().length);
    // console.log(imageData);

    // Convert the image using libvips
    const filePath = path.join(
      UPLOAD_PATH,
      imageName + "." + imageData.fromFormat
    );
    const outputFilePath = path.join(
      UPLOAD_PATH,
      `${imageName}.${imageData.toFormat}`
    );

    const convertImages = async () => {
      return new Promise((resolve, reject) => {
        const convert = spawn("vips", ["copy", filePath, outputFilePath]);
        convert.on("exit", (code) => {
          if (code !== 0) {
            res.writeHead(500, {
              "Content-Type": "application/json",
            });
            res.end(
              JSON.stringify({
                error: "Image conversion error",
              })
            );
            reject(new Error("Image conversion error"));
          } else {
            res.writeHead(200, {
              "Content-Type": "application/json",
            });
            res.end(
              JSON.stringify({
                status: "Upload and conversion complete",
                image: imageName,
              })
            );
            resolve();
          }
        });
      });
    };

    await addToQueue(convertImages);

    // exec(
    //   `/opt/homebrew/opt/vips/bin/vips copy ${filePath} ${outputFilePath}`,
    //   (err, stdout, stderr) => {
    //     if (err) {
    //       console.log("executing... error...");
    //       res.writeHead(500, { "Content-Type": "application/json" });
    //       return res.end(
    //         JSON.stringify({ error: "Image conversion error", details: stderr })
    //       );
    //     }

    //     res.writeHead(200, { "Content-Type": "application/json" });
    //     return res.end(
    //       JSON.stringify({
    //         status: "Upload and conversion complete",
    //         filePath: outputFilePath,
    //       })
    //     );
    //   }
    // );

    try {
      //   res.writeHead(201, { "Content-Type": "application/json" });
      //   return res.end(body);
    } catch (err) {
      //   res.writeHead(500, { "Content-Type": "text/plain" });
      //   res.end("Error converting image");
      req.logger(req, 500, "Request timed out on server");
    } finally {
      clearTimeout(timeout);
    }
  });

  req.on("error", (err) => {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Error converting image");
    req.logger(req, 500, "Error converting image");
  });

  req.on("close", () => {
    clearTimeout(timeout);
    // req.logger(req, 500, "Client connection closed.");
  });
};

export const downloadImage = async (req, res) => {
  const { imageName } = req.params;
  const filePath = path.join(UPLOAD_PATH, imageName);

  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("File not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${imageName}"`,
    });

    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  });
};

// const imageUploader = (req, res) => {
//   if (
//     req.headers["content-type"] &&
//     req.headers["content-type"].startsWith("multipart/form-data")
//   ) {
//     const boundary = req.headers["content-type"].split("boundary=")[1];
//     let rawData = Buffer.alloc(0);

//     req.on("data", (chunk) => {
//       rawData = Buffer.concat([rawData, chunk]);
//     });

//     req.on("end", async () => {
//       const parts = rawData.toString().split(`--${boundary}`);
//       for (const part of parts) {
//         if (part.includes("Content-Disposition: form-data")) {
//           const nameMatch = part.match(/name="([^"]+)"/);
//           const fileNameMatch = part.match(/filename="([^"]+)"/);

//           if (fileNameMatch) {
//             const fileName = fileNameMatch[1];
//             const fileContentStartIndex = part.indexOf("\r\n\r\n") + 4;
//             const fileContentEndIndex = part.lastIndexOf("\r\n--");
//             const fileContent = part.slice(
//               fileContentStartIndex,
//               fileContentEndIndex
//             );

//             const filePath = path.join(UPLOAD_PATH, fileName);
//             await fs.writeFile(filePath, fileContent);

//             const convertImage = async () => {
//               return new Promise((resolve, reject) => {
//                 const outputFilePath = path.join(
//                   UPLOAD_PATH,
//                   `converted-${fileName}`
//                 );
//                 const convert = spawn("vips", [
//                   "copy",
//                   filePath,
//                   outputFilePath,
//                 ]);
//                 convert.on("exit", (code) => {
//                   if (code !== 0) {
//                     res.writeHead(500, {
//                       "Content-Type": "application/json",
//                     });
//                     res.end(
//                       JSON.stringify({
//                         error: "Image conversion error",
//                       })
//                     );
//                     reject(new Error("Image conversion error"));
//                   } else {
//                     res.writeHead(200, {
//                       "Content-Type": "application/json",
//                     });
//                     res.end(
//                       JSON.stringify({
//                         status: "Upload and conversion complete",
//                         filePath: outputFilePath,
//                       })
//                     );
//                     resolve();
//                   }
//                 });
//               });
//             };

//             addToQueue(convertImage);
//           }
//         }
//       }
//     });
//   } else {
//     res.writeHead(400, { "Content-Type": "application/json" });
//     res.end(JSON.stringify({ error: "Invalid content type" }));
//   }
// };
