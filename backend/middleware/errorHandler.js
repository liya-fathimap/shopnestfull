export function notFoundHandler(_req, res) {
  res.status(404).json({ error: { message: "Resource not found" } });
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal server error";

  if (error.name === "ValidationError" || error.name === "CastError" || error.type === "entity.parse.failed") {
    statusCode = 400;
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists";
  }

  if (statusCode >= 500) {
    console.error(error);
    message = "Internal server error";
  }

  return res.status(statusCode).json({ error: { message } });
}
