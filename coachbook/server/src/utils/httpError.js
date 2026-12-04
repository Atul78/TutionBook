// Usage: throw httpError(400, 'Message', 'VALIDATION')
module.exports = function httpError(status, message, code = 'ERROR') {
  const err = new Error(message);
  err.status = status;
  err.code = code;
  return err;
};
