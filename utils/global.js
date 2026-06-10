export const sendResponse = (res, statusCode, contentType, data) => {
  res.writeHead(statusCode, { "Content-Type": contentType });
  return res.end(data);
};

export const getRequestData = (req) => {
  return new Promise((resolve, reject) => {
    if (req.method !== "POST" && req.method !== "PUT") {
      resolve({});
      return;
    }

    let body = [];

    req.on("data", (chunk) => {
      body.push(chunk);
    });

    req.on("end", () => {
      body = Buffer.concat(body);

      const contentType = req.headers["content-type"];

      if (contentType === "application/json") {
        try {
          // const parsedBody = JSON.parse(body.toString());
          // const sanitizedBody = sanitizeObject(parsedBody);
          // resolve(sanitizedBody);
          resolve(JSON.parse(body.toString()));
        } catch (err) {
          reject(new Error("Invalid JSON"));
        }
      } else if (contentType === "application/x-www-form-urlencoded") {
        try {
          resolve(body.toString());
        } catch (err) {
          reject(new Error("Invalid URL-encoded data"));
        }
      } else if (contentType && contentType.startsWith("multipart/form-data")) {
        resolve(parseMultipart(body, contentType));
      } else {
        // Handle other types of data (binary, text, etc.)
        resolve(body);
      }
    });

    req.on("error", (err) => {
      reject(err);
    });

    req.on("timeout", () => {
      reject(new Error("Request timeout"));
    });
  });
};
