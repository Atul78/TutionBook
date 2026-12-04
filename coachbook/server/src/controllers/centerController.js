const Center = require("../models/Center");
const httpError = require("../utils/httpError");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/center
exports.getCenter = asyncHandler(async (req, res) => {
  const center = await Center.findById(req.user.centerId);
  if (!center) throw httpError(404, "Center nahi mila", "NOT_FOUND");
  res.json(center);
});

// PATCH /api/center  { name?, city?, language? }
exports.updateCenter = asyncHandler(async (req, res) => {
  const allowed = ["name", "city", "language"];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  if (updates.name !== undefined && !String(updates.name).trim()) {
    throw httpError(400, "Center ka naam khali nahi ho sakta", "VALIDATION");
  }

  const center = await Center.findByIdAndUpdate(req.user.centerId, updates, {
    new: true,
    runValidators: true, // language sirf 'hi' ya 'en'
  });
  if (!center) throw httpError(404, "Center nahi mila", "NOT_FOUND");
  res.json(center);
});
