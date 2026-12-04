const Batch = require('../models/Batch');
const Student = require('../models/Student');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/batches  (?all=true to include inactive)
exports.getBatches = asyncHandler(async (req, res) => {
  const filter = { centerId: req.user.centerId };
  if (req.query.all !== 'true') filter.active = true;

  const batches = await Batch.find(filter).sort({ createdAt: -1 });
  res.json(batches);
});

// POST /api/batches  { name, timing?, monthlyFee }
exports.createBatch = asyncHandler(async (req, res) => {
  const { name, timing, monthlyFee } = req.body;
  if (!name || monthlyFee === undefined) {
    throw httpError(400, 'Batch ka naam aur monthly fee zaruri hai', 'VALIDATION');
  }

  const batch = await Batch.create({
    centerId: req.user.centerId, // body se nahi, token se
    name,
    timing,
    monthlyFee,
  });
  res.status(201).json(batch);
});

// PATCH /api/batches/:id  { name?, timing?, monthlyFee?, active? }
exports.updateBatch = asyncHandler(async (req, res) => {
  const allowed = ['name', 'timing', 'monthlyFee', 'active'];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  const batch = await Batch.findOneAndUpdate(
    { _id: req.params.id, centerId: req.user.centerId },
    updates,
    { new: true, runValidators: true }
  );
  if (!batch) throw httpError(404, 'Batch nahi mila', 'NOT_FOUND');

  // Batch band kiya to uske students ko bhi inactive kar do? Nahi, wo owner decide kare.
  res.json(batch);
});