// Standard error format: { error: "message", code: "VALIDATION" }
exports.notFound = (req, res) =>
  res.status(404).json({ error: "Route not found", code: "NOT_FOUND" });

exports.errorHandler = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    return res.status(400).json({ error: message, code: "VALIDATION" });
  }
  if (err.code === 11000) {
    return res
      .status(409)
      .json({ error: "Ye record pehle se maujood hai", code: "DUPLICATE" });
  }
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ error: "Galat id format", code: "VALIDATION" });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    error: status === 500 ? "Server me kuch gadbad hui" : err.message,
    code: err.code || "ERROR",
  });
};
