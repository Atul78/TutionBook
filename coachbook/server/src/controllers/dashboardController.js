const Batch = require("../models/Batch");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Fee = require("../models/Fee");
const asyncHandler = require("../utils/asyncHandler");
const { generateMonthFees } = require("./feeController");

const IST_MS = 5.5 * 60 * 60 * 1000;

// GET /api/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const { centerId } = req.user;

  const nowIST = new Date(Date.now() + IST_MS).toISOString();
  const today = nowIST.slice(0, 10); // YYYY-MM-DD
  const month = today.slice(0, 7); // YYYY-MM

  // Is mahine ke fee records ready hone chahiye, warna numbers adhure dikhenge
  await generateMonthFees(centerId, month);

  const [batches, students, attendance, fees] = await Promise.all([
    Batch.find({ centerId, active: true }).sort({ name: 1 }),
    Student.find({ centerId, active: true }).select("batchId"),
    Attendance.find({ centerId, date: today }),
    Fee.find({ centerId, month }).populate({
      path: "studentId",
      select: "name parentPhone batchId",
      populate: { path: "batchId", select: "name" },
    }),
  ]);

  // ---------- Aaj ki attendance ----------
  const totalByBatch = new Map();
  students.forEach((s) => {
    const key = String(s.batchId);
    totalByBatch.set(key, (totalByBatch.get(key) || 0) + 1);
  });
  const recordByBatch = new Map(attendance.map((a) => [String(a.batchId), a]));

  const batchStats = batches.map((b) => {
    const total = totalByBatch.get(String(b._id)) || 0;
    const rec = recordByBatch.get(String(b._id));
    const absent = rec ? Math.min(rec.absentIds.length, total) : null;
    return {
      batchId: b._id,
      name: b.name,
      timing: b.timing,
      total,
      saved: !!rec,
      absent,
      present: rec ? total - absent : null,
    };
  });

  const marked = batchStats.filter((b) => b.saved);
  const markedTotal = marked.reduce((sum, b) => sum + b.total, 0);
  const markedPresent = marked.reduce((sum, b) => sum + b.present, 0);

  const attendanceSummary = {
    date: today,
    totalStudents: students.length,
    batchesMarked: marked.length,
    // Jin batches me students hain par aaj ki attendance abhi nahi lagi
    batchesPending: batchStats.filter((b) => b.total > 0 && !b.saved).length,
    present: markedPresent,
    absent: markedTotal - markedPresent,
    percentage: markedTotal
      ? Math.round((markedPresent / markedTotal) * 100)
      : null,
    batches: batchStats,
  };

  // ---------- Is mahine ki fee ----------
  const rows = fees
    .filter((f) => f.studentId)
    .map((f) => ({
      feeId: f._id,
      studentId: f.studentId._id,
      name: f.studentId.name,
      parentPhone: f.studentId.parentPhone,
      batch: f.studentId.batchId?.name,
      amountDue: f.amountDue,
      amountPaid: f.amountPaid,
      pending: Math.max(f.amountDue - f.amountPaid, 0),
    }));

  const feeSummary = {
    month,
    totalDue: rows.reduce((s, r) => s + r.amountDue, 0),
    collected: rows.reduce((s, r) => s + r.amountPaid, 0),
    pending: rows.reduce((s, r) => s + r.pending, 0),
    pendingCount: rows.filter((r) => r.pending > 0).length,
  };

  const topDefaulters = rows
    .filter((r) => r.pending > 0)
    .sort((a, b) => b.pending - a.pending)
    .slice(0, 5);

  res.json({ attendance: attendanceSummary, fees: feeSummary, topDefaulters });
});
