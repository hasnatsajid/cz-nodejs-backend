export const sendRequest = (req, res) => {
  let body = "";
  let timeout;

  // timeout = req.setTimeout(10000, () => {
  //   res.writeHead(500, { "Content-Type": "text/plain" });
  //   res.end("Error converting image");
  //   return req.logger(req, 500, "Request timed out on server");
  // });

  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", () => {
    req.body = body;
    // try {
    //   res.writeHead(201, { "Content-Type": "application/json" });
    //   res.end(body);
    // } catch (err) {
    //   res.writeHead(500, { "Content-Type": "text/plain" });
    //   res.end("Error converting image");
    //   req.logger(req, 500, "Request timed out on server");
    // } finally {
    //   clearTimeout(timeout);
    // }
  });

  req.on("error", (err) => {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Error converting image");
    req.logger(req, 500, "Error converting image");
  });

  // req.on("close", () => {
  //   // clearTimeout(timeout);
  //   // req.logger(req, 500, "Client connection closed.");
  // });
};
