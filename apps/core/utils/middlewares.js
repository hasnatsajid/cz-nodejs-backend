export const handleMiddlewares = async (
  middlewares,
  req,
  res,
  finalHandler
) => {
  const next = (index) => {
    if (index >= middlewares.length) {
      return finalHandler(req, res);
    }
    middlewares[index](req, res, () => next(index + 1));
  };
  next(0);
};
