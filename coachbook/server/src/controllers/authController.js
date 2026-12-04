const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Center = require('../models/Center');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (user) =>
  jwt.sign({ id: user._id, centerId: user.centerId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  centerId: user.centerId,
});

const publicCenter = (c) =>
  c && { id: c._id, name: c.name, city: c.city, language: c.language };

// POST /api/auth/signup  { name, email, phone?, password, centerName, city? }
exports.signup = asyncHandler(async (req, res) => {
  const { name, email, phone, password, centerName, city } = req.body;

  if (!name || !email || !password || !centerName) {
    throw httpError(400, 'Naam, email, password aur center ka naam zaruri hai', 'VALIDATION');
  }
  if (password.length < 6) {
    throw httpError(400, 'Password kam se kam 6 character ka ho', 'VALIDATION');
  }
  if (await User.findOne({ email: email.toLowerCase() })) {
    throw httpError(409, 'Is email se account pehle se hai', 'DUPLICATE');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = new User({ name, email, phone, passwordHash });

  // 1 owner = 1 center. Center ko ownerId chahiye, isliye user ka _id pehle hi ban chuka hai.
  let center;
  try {
    center = await Center.create({ ownerId: user._id, name: centerName, city });
    user.centerId = center._id;
    await user.save();
  } catch (err) {
    if (center) await Center.deleteOne({ _id: center._id }); // adhura data saaf
    throw err;
  }

  res.status(201).json({
    token: signToken(user),
    user: publicUser(user),
    center: publicCenter(center),
  });
});

// POST /api/auth/login  { email, password }
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw httpError(400, 'Email aur password daalo', 'VALIDATION');
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw httpError(401, 'Email ya password galat hai', 'INVALID_CREDENTIALS');

  const center = await Center.findById(user.centerId);
  res.json({
    token: signToken(user),
    user: publicUser(user),
    center: publicCenter(center),
  });
});

// GET /api/auth/me  (protected)
exports.me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw httpError(401, 'User nahi mila', 'UNAUTHORIZED');
  const center = await Center.findById(req.user.centerId);
  res.json({ user: publicUser(user), center: publicCenter(center) });
});
