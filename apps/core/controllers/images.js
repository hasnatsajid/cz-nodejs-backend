import path from "node:path";
import fs, { constants } from "node:fs";

const UPLOAD_PATH = path.join(process.cwd(), "public", "uploads");

// Single Binary image uploader
export const uploadImage = (req, res) => {
  if (req.headers["content-type"].startsWith("image/")) {
    let imageData = Buffer.alloc(0); // Accumulate image data

    req.on("data", (chunk) => {
      imageData = Buffer.concat([imageData, chunk]);
    });

    req.on("end", () => {
      fs.writeFile("converted_image.jpg", imageData, (err) => {
        if (err) {
          console.error(err);
          res.writeHead(500);
          res.end("Error saving image");
          return;
        }
        res.writeHead(200);
        res.end("Image received successfully");
      });
    });
  } else {
    res.writeHead(400);
    res.end("Only image uploads are allowed");
  }
};

// SINGLE IMAGE UPLOADER
// export const imageUploader = (req, res) => {
//   if (
//     !req.headers["content-type"] ||
//     !req.headers["content-type"].startsWith("multipart/form-data")
//   ) {
//     res.writeHead(400, { "Content-Type": "application/json" });
//     res.end(JSON.stringify({ error: "Invalid content type" }));
//     return;
//   }

//   const boundary = req.headers["content-type"].split("boundary=")[1];
//   let rawData = Buffer.alloc(0);
//   let currentPart = "";

//   req.on("data", (chunk) => {
//     rawData = Buffer.concat([rawData, chunk]);
//   });

//   req.on("end", () => {
//     const parts = rawData.toString("binary").split(`--${boundary}`); // Decode as binary

//     for (const part of parts) {
//       if (part.trim() === "--") {
//         // End of multipart data
//         break;
//       }

//       currentPart += part;

//       if (currentPart.includes("Content-Disposition: form-data")) {
//         const fileNameMatch = currentPart.match(/filename="([^"]+)"/);
//         if (fileNameMatch) {
//           const fileName = fileNameMatch[1];

//           // Validate filename (optional)
//           // if (!isValidFilename(fileName)) {
//           //   res.writeHead(400, { 'Content-Type': 'application/json' });
//           //   res.end(JSON.stringify({ error: 'Invalid filename' }));
//           //   return;
//           // }

//           // Extract file content start index
//           const contentStart = currentPart.indexOf("\r\n\r\n") + 4;

//           // Find the end of file content (before next boundary)
//           const nextBoundaryIndex = currentPart.indexOf(`--${boundary}`);
//           const fileContentEndIndex =
//             nextBoundaryIndex !== -1 ? nextBoundaryIndex : currentPart.length;

//           const fileContent = currentPart.slice(
//             contentStart,
//             fileContentEndIndex
//           );

//           const filePath = path.join(UPLOAD_PATH, fileName);

//           // Ensure directory exists (optional)
//           if (!fs.existsSync(UPLOAD_PATH)) {
//             fs.mkdirSync(UPLOAD_PATH, { recursive: true });
//           }

//           try {
//             console.log(filePath);
//             fs.writeFileSync(filePath, fileContent, "binary");
//             res.writeHead(200, { "Content-Type": "application/json" });
//             return res.end(JSON.stringify({ message: "Upload successful" }));
//           } catch (error) {
//             console.error("Upload failed:", error);
//             res.writeHead(500, { "Content-Type": "application/json" });
//             res.end(JSON.stringify({ error: "Upload error" }));
//           }

//           currentPart = ""; // Reset current part for next file
//         }
//       }
//     }
//   });
// };

// MULTIPLE UPLOAD HANDLER
export const imageUploader = async (req, res) => {
  if (
    !req.headers["content-type"] ||
    !req.headers["content-type"].startsWith("multipart/form-data")
  ) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Invalid content type" }));
    return;
  }

  const boundary = req.headers["content-type"].split("boundary=")[1];
  let rawData = Buffer.alloc(0);
  let currentPart = "";
  const uploadedFiles = []; // Array to store uploaded files
  const uploadedImages = [];

  req.on("data", (chunk) => {
    rawData = Buffer.concat([rawData, chunk]);

    if (rawData.length > req.MAX_PAYLOAD_SIZE) {
      res
        .writeHead(413, { "Content-Type": "text/plain" })
        .end("Request Entity Too Large");
      req.connection.destroy();
    }
  });

  await req.on("end", async () => {
    const parts = rawData.toString("binary").split(`--${boundary}`); // Decode as binary
    for (const part of parts) {
      if (part.trim() === "--") {
        // End of multipart data
        break;
      }

      currentPart += part;

      if (currentPart.includes("Content-Disposition: form-data")) {
        const fileNameMatch = currentPart.match(/filename="([^"]+)"/);
        if (fileNameMatch) {
          let fileName = fileNameMatch[1];

          // Validate filename (optional)
          // if (!isValidFilename(fileName)) {
          //   // ... handle invalid filename
          //   continue;
          // }

          // Generate a unique filename if a conflict exists

          fileName = fileName.replace(/\s/g, "-");

          let filePath = path.join(UPLOAD_PATH, fileName);

          await fs.promises
            .access(filePath, constants.F_OK)
            .then(() => {
              const extension = path.extname(fileName);
              const base = path
                .basename(fileName, extension)
                .replace(/\./g, "-"); // Replace dots with hyphens
              fileName = `${base}-${Math.random()
                .toString(36)
                .substring(2, 15)}${extension}`;
              filePath = path.join(UPLOAD_PATH, fileName);
            })
            .catch((err) => {});

          // Extract file content start index
          const contentStart = currentPart.indexOf("\r\n\r\n") + 4;

          // Find the end of file content (before next boundary)
          const nextBoundaryIndex = currentPart.indexOf(`--${boundary}`);
          const fileContentEndIndex =
            nextBoundaryIndex !== -1 ? nextBoundaryIndex : currentPart.length;

          const fileContent = currentPart.slice(
            contentStart,
            fileContentEndIndex
          );

          uploadedFiles.push({ fileName, fileContent }); // Add file info to the array
          uploadedImages.push(fileName);

          currentPart = ""; // Reset current part for next file
        }
      }
    }

    if (uploadedFiles.length === 0) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "No files uploaded" }));
      return req.logger(req, 404);
    }

    let uploadErrors = false;
    for (const file of uploadedFiles) {
      const filePath = path.join(UPLOAD_PATH, file.fileName);

      if (!fs.existsSync(UPLOAD_PATH)) {
        fs.mkdirSync(UPLOAD_PATH, { recursive: true });
      }

      fs.writeFile(filePath, file.fileContent, "binary", (err) => {
        if (err) {
          console.error("Upload failed:", err);
          uploadErrors = true;
        }
      });
    }

    if (uploadErrors) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Upload error" }));
      return req.logger(req, 500);
    } else {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          images: [...new Set(uploadedImages)],
          uploaded: uploadedFiles.length,
        })
      );
      return req.logger(req, 200);
    }
  });
};
