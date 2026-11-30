function malformedJsonHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Malformed JSON payload. Please verify your request syntax"
    });
  }
  return next(err);
}

function notFoundHandler(req, res, next) {
  return res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} not found`
  });
}

function errorHandler(err, req, res, next) {
  console.error("Unhandled error:", err);

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode === 500
      ? "An unexpected internal server error occurred"
      : err.message || "An error occurred";

  return res.status(statusCode).json({
    success: false,
    message
  });
}

module.exports = {
  malformedJsonHandler,
  notFoundHandler,
  errorHandler
};
