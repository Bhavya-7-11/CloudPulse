export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;

  let message = err.message || "Internal server error";

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid incident ID";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Database validation failed";
  }

  if (err.name === "VersionError") {
    statusCode = 409;
    message =
      "Incident was modified by another request. Refresh and retry.";
  }

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  }

  if (statusCode >= 500) {
    console.error(err);
    message = "Internal server error";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};