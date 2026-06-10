export const createUser = (req, res) => {
  res.end("create user");
  req.logger(req, 200);

  req.on("data", (chunk) => {
    body += chunk;
  });
  req.on("end", () => {
    const newUser = JSON.parse(body);
    newUser.id = users.length + 1;
    users.push(newUser);
    res.writeHead(201, { "Content-Type": "application/json" });
    res.end(JSON.stringify(newUser));
  });
  // Handle POST request to create a user
};
