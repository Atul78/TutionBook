const Student = require("../models/Student");
const Batch = require("../models/Batch");
const httpError = require("../utils/httpError");
const asyncHandler = require("../utils/asyncHandler");

// Check: batch isi center ka hai ya nahi (doosre center ka batchId na chal sake)
async function ensureBatchBelongsToCenter(batchId, centerId) {
  const batch = await Batch.findOne({ _id: batchId, centerId });
  if (!batch)
    throw httpError(400, "Ye batch aapke center me nahi hai", "VALIDATION");
  return batch;
}

// GET /api/students?batchId=&search=&all=true
exports.getStudents = asyncHandler(async (req, res) => {
  const { batchId, search, all } = req.query;
  const filter = { centerId: req.user.centerId };

  if (all !== "true") filter.active = true;
  if (batchId) filter.batchId = batchId;
  if (search) filter.name = { $regex: search.trim(), $options: "i" };

  const students = await Student.find(filter)
    .populate("batchId", "name monthlyFee")
    .sort({ name: 1 });
  res.json(students);
});

// POST /api/students  { name, parentPhone, batchId, feeOverride? }
exports.createStudent = asyncHandler(async (req, res) => {
  const { name, parentPhone, batchId, feeOverride } = req.body;
  if (!name || !parentPhone || !batchId) {
    throw httpError(
      400,
      "Naam, parent ka phone aur batch zaruri hai",
      "VALIDATION",
    );
  }
  await ensureBatchBelongsToCenter(batchId, req.user.centerId);

  const student = await Student.create({
    centerId: req.user.centerId,
    name,
    parentPhone,
    batchId,
    feeOverride: feeOverride ?? null,
  });
  res.status(201).json(student);
});

// PATCH /api/students/:id  { name?, parentPhone?, batchId?, feeOverride?, active? }
exports.updateStudent = asyncHandler(async (req, res) => {
  const allowed = ["name", "parentPhone", "batchId", "feeOverride", "active"];
  const updates = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  if (updates.batchId) {
    await ensureBatchBelongsToCenter(updates.batchId, req.user.centerId);
  }

  const student = await Student.findOneAndUpdate(
    { _id: req.params.id, centerId: req.user.centerId },
    updates,
    { new: true, runValidators: true },
  );
  if (!student) throw httpError(404, "Student nahi mila", "NOT_FOUND");
  res.json(student);
});
