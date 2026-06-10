import { logger } from "../utils.js";

export const routes = { GET: {}, POST: {}, PUT: {}, DELETE: {} };

const MAX_PAYLOAD_SIZE = 10 * 1024 * 1024; // 10 MB

export const handleApiRequest = async (req, res) => {
  const { method, url } = req;

  const parsedUrl = new URL(url, `https://${req.headers.host}`);
  const path = parsedUrl.pathname;

  // Extract route path
  req.logger = logger;
  req.MAX_PAYLOAD_SIZE = MAX_PAYLOAD_SIZE;

  // Get route handler based on method and path
  // Find the route handler based on method and path
  const routeEntry = Object.entries(routes[method.toUpperCase()] || {}).find(
    ([routePath]) => {
      const regex = new RegExp(`^${routePath.replace(/:\w+/g, "([^/]+)")}$`);
      return regex.test(path);
    }
  );

  if (!routeEntry) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");

    req.logger(req, 404);
    return;
  }

  const [routePath, routeHandler] = routeEntry;

  // Extract route parameters
  const paramNames = (routePath.match(/:\w+/g) || []).map((name) =>
    name.substring(1)
  );
  const paramValues =
    path.match(new RegExp(routePath.replace(/:\w+/g, "([^/]+)"))) || [];
  const params = paramNames.reduce((acc, name, index) => {
    acc[name] = paramValues[index + 1];
    return acc;
  }, {});

  req.params = params;

  // Call route handler
  await routeHandler(req, res);
};

// export const get = (path, handler) => {
//   routes.GET[path] = handler;
// };

// export const post = (path, handler) => {
//   routes.POST[path] = handler;
// };

// export const put = (path, handler) => {
//   routes.PUT[path] = handler;
// };

// export const del = (path, handler) => {
//   routes.DELETE[path] = handler;
// };

// Function to define routes with a prefix
export const appRouter = ({ globalPrefix = "/api", localPrefix = "" }) => {
  return {
    get: (path, handler) => {
      routes.GET[globalPrefix + localPrefix + path] = handler;
    },
    post: (path, handler) => {
      routes.POST[globalPrefix + localPrefix + path] = handler;
    },
    put: (path, handler) => {
      routes.PUT[globalPrefix + localPrefix + path] = handler;
    },
    del: (path, handler) => {
      routes.DELETE[globalPrefix + localPrefix + path] = handler;
    },
  };
};
