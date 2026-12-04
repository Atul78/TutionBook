// Async controller me try/catch baar-baar na likhna pade
module.exports = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
