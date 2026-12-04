const jwt = require('jsonwebtoken');
const httpError = require('../utils/httpError');

// Token verify karke req.user = { id, centerId } set karta hai.
// Baaki saari routes me centerId yahin se lena, body se kabhi nahi.
module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(httpError(401, 'Login zaruri hai', 'UNAUTHORIZED'));

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, centerId: payload.centerId };
    next();
  } catch {
    next(httpError(401, 'Session expire ho gaya, dobara login karo', 'UNAUTHORIZED'));
  }
};
