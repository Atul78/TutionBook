const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Batch = require("../models/Batch");
const Student = require("../models/Student");
const httpError = require("../utils/httpError");
const asyncHandler = require("../utils/asyncHandler");

// Aaj ki date India (IST) ke hisaab se, YYYY-MM-DD
function todayIST() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function validateDate(date) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(date))) {
    throw httpError(400, "Date YYYY-MM-DD format me do", "VALIDATION");
  }
  if (date > todayIST()) {
    throw httpError(400, "Future ki attendance nahi lag sakti", "VALIDATION");
  }
}

async function getOwnBatch(batchId, centerId) {
  if (!mongoose.isValidObjectId(batchId)) {
    throw httpError(400, "Galat batchId", "VALIDATION");
  }
  const batch = await Batch.findOne({ _id: batchId, centerId });
  if (!batch) throw httpError(404, "Batch nahi mila", "NOT_FOUND");
  return batch;
}

// GET /api/attendance?batchId=&date=YYYY-MM-DD
// Batch ke saare active students, har ek ke saath absent true/false
exports.getAttendance = asyncHandler(async (req, res) => {
  const { batchId, date } = req.query;
  const { centerId } = req.user;

  validateDate(date);
  await getOwnBatch(batchId, centerId);

  const students = await Student.find({ centerId, batchId, active: true })
    .select("name parentPhone")
    .sort({ name: 1 });

  const record = await Attendance.findOne({ centerId, batchId, date });
  const absentSet = new Set((record?.absentIds || []).map(String));

  const list = students.map((s) => ({
    _id: s._id,
    name: s.name,
    parentPhone: s.parentPhone,
    absent: absentSet.has(String(s._id)),
  }));

  const absentCount = list.filter((s) => s.absent).length;

  res.json({
    batchId,
    date,
    saved: !!record, // false = is date ki attendance abhi lagi hi nahi
    summary: {
      total: list.length,
      absent: absentCount,
      present: list.length - absentCount,
    },
    students: list,
  });
});

// PUT /api/attendance  { batchId, date, absentIds: [studentId, ...] }
// Pehli baar = create, dobara = update (upsert)
exports.saveAttendance = asyncHandler(async (req, res) => {
  const { batchId, date, absentIds = [] } = req.body;
  const { centerId } = req.user;

  validateDate(date);
  await getOwnBatch(batchId, centerId);

  if (!Array.isArray(absentIds)) {
    throw httpError(400, "absentIds array hona chahiye", "VALIDATION");
  }
  const uniqueIds = [...new Set(absentIds.map(String))];
  if (!uniqueIds.every((id) => mongoose.isValidObjectId(id))) {
    throw httpError(400, "absentIds me galat id hai", "VALIDATION");
  }

  // Sirf isi center + isi batch ke students allow
  const valid = await Student.find({
    _id: { $in: uniqueIds },
    centerId,
    batchId,
  }).select("_id");

  if (valid.length !== uniqueIds.length) {
    throw httpError(400, "Kuch students is batch ke nahi hain", "VALIDATION");
  }

  const record = await Attendance.findOneAndUpdate(
    { centerId, batchId, date },
    { $set: { absentIds: valid.map((s) => s._id) } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const total = await Student.countDocuments({
    centerId,
    batchId,
    active: true,
  });

  res.json({
    saved: true,
    date: record.date,
    absent: record.absentIds.length,
    present: Math.max(total - record.absentIds.length, 0),
  });
});
