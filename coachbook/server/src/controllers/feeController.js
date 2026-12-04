const Fee = require("../models/Fee");
const Student = require("../models/Student");
const Batch = require("../models/Batch");
const httpError = require("../utils/httpError");
const asyncHandler = require("../utils/asyncHandler");
const mongoose = require("mongoose");

const IST_MS = 5.5 * 60 * 60 * 1000;

// Abhi ka mahina India (IST) ke hisaab se: "YYYY-MM"
function currentMonthIST() {
  return new Date(Date.now() + IST_MS).toISOString().slice(0, 7);
}

function validateMonth(month) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw httpError(400, "Month YYYY-MM format me do", "VALIDATION");
  }
  if (month > currentMonthIST()) {
    throw httpError(
      400,
      "Aane wale mahine ki fee abhi nahi ban sakti",
      "VALIDATION",
    );
  }
}

// Is mahine ke liye jin active students ka fee record nahi bana, unka bana do.
// Cron ki zarurat nahi: mahine me pehli baar GET /fees chalega to khud ban jayega.
async function generateMonthFees(centerId, month) {
  const [y, m] = month.split("-").map(Number);
  // Agle mahine ki shuruaat (IST), taaki mahine ke beech join hone wale bhi aa jayein
  const nextMonthStart = new Date(Date.UTC(y, m, 1) - IST_MS);

  const [students, batches] = await Promise.all([
    Student.find({ centerId, active: true, joinedOn: { $lt: nextMonthStart } }),
    Batch.find({ centerId }), // inactive batches bhi, kyunki students unme ho sakte hain
  ]);
  if (students.length === 0) return;

  const batchFee = new Map(batches.map((b) => [String(b._id), b.monthlyFee]));

  const ops = students.map((s) => ({
    updateOne: {
      filter: { studentId: s._id, month },
      update: {
        $setOnInsert: {
          centerId,
          amountDue: s.feeOverride ?? batchFee.get(String(s.batchId)) ?? 0,
          amountPaid: 0,
          payments: [],
        },
      },
      upsert: true,
    },
  }));

  try {
    await Fee.bulkWrite(ops, { ordered: false });
  } catch (err) {
    // Do requests ek saath aayi to duplicate key aa sakta hai, wo safe hai
    const onlyDuplicates =
      err.writeErrors && err.writeErrors.every((e) => e.err?.code === 11000);
    if (!onlyDuplicates && err.code !== 11000) throw err;
  }
}

function summarize(fee) {
  const pending = Math.max(fee.amountDue - fee.amountPaid, 0);
  return {
    _id: fee._id,
    month: fee.month,
    amountDue: fee.amountDue,
    amountPaid: fee.amountPaid,
    pending,
    status: pending === 0 ? "paid" : "pending",
    overpaid: fee.amountPaid > fee.amountDue,
    payments: fee.payments,
  };
}

// GET /api/fees?month=YYYY-MM&status=all|pending|paid&batchId=
exports.getFees = asyncHandler(async (req, res) => {
  const { centerId } = req.user;
  const month = req.query.month || currentMonthIST();
  const status = req.query.status || "all";
  const { batchId } = req.query;

  validateMonth(month);
  if (!["all", "pending", "paid"].includes(status)) {
    throw httpError(
      400,
      "status all, pending ya paid ho sakta hai",
      "VALIDATION",
    );
  }

  await generateMonthFees(centerId, month);

  const filter = { centerId, month };
  if (batchId) {
    if (!mongoose.isValidObjectId(batchId)) {
      throw httpError(400, "Galat batchId", "VALIDATION");
    }
    filter.studentId = {
      $in: await Student.find({ centerId, batchId }).distinct("_id"),
    };
  }

  const fees = await Fee.find(filter).populate({
    path: "studentId",
    select: "name parentPhone batchId active",
    populate: { path: "batchId", select: "name" },
  });

  const rows = fees.map((f) => ({
    ...summarize(f),
    student: f.studentId && {
      _id: f.studentId._id,
      name: f.studentId.name,
      parentPhone: f.studentId.parentPhone,
      batch: f.studentId.batchId?.name,
      active: f.studentId.active,
    },
  }));

  // Summary poore mahine ka (status filter se pehle)
  const summary = rows.reduce(
    (acc, r) => {
      acc.totalDue += r.amountDue;
      acc.totalPaid += r.amountPaid;
      acc.totalPending += r.pending;
      if (r.status === "pending") acc.pendingCount += 1;
      return acc;
    },
    { totalDue: 0, totalPaid: 0, totalPending: 0, pendingCount: 0 },
  );

  const list = rows
    .filter((r) => status === "all" || r.status === status)
    .sort(
      (a, b) =>
        b.pending - a.pending ||
        (a.student?.name || "").localeCompare(b.student?.name || ""),
    );

  res.json({ month, summary, fees: list });
});

// POST /api/fees/:id/payments  { amount, date?, mode? }
exports.addPayment = asyncHandler(async (req, res) => {
  const { amount, date, mode = "cash" } = req.body;

  const amt = Number(amount);
  if (!Number.isFinite(amt) || amt <= 0) {
    throw httpError(400, "Amount 0 se zyada hona chahiye", "VALIDATION");
  }
  if (!["cash", "upi", "other"].includes(mode)) {
    throw httpError(400, "mode cash, upi ya other ho sakta hai", "VALIDATION");
  }

  let payDate = new Date();
  if (date) {
    payDate = new Date(date);
    if (isNaN(payDate)) throw httpError(400, "Date galat hai", "VALIDATION");
    if (payDate > new Date())
      throw httpError(400, "Future ki date nahi chalegi", "VALIDATION");
  }

  // $push + $inc ek hi atomic update me, taaki amountPaid aur payments hamesha match rahein
  const fee = await Fee.findOneAndUpdate(
    { _id: req.params.id, centerId: req.user.centerId },
    {
      $push: { payments: { amount: amt, date: payDate, mode } },
      $inc: { amountPaid: amt },
    },
    { new: true, runValidators: true },
  );
  if (!fee) throw httpError(404, "Fee record nahi mila", "NOT_FOUND");

  res.status(201).json(summarize(fee));
});

// DELETE /api/fees/:id/payments/:paymentId  (galat entry hata do)
exports.deletePayment = asyncHandler(async (req, res) => {
  const { centerId } = req.user;

  const fee = await Fee.findOne({ _id: req.params.id, centerId });
  if (!fee) throw httpError(404, "Fee record nahi mila", "NOT_FOUND");

  const payment = fee.payments.id(req.params.paymentId);
  if (!payment) throw httpError(404, "Payment nahi mili", "NOT_FOUND");

  const updated = await Fee.findOneAndUpdate(
    { _id: fee._id, centerId, "payments._id": payment._id },
    {
      $pull: { payments: { _id: payment._id } },
      $inc: { amountPaid: -payment.amount },
    },
    { new: true },
  );
  if (!updated)
    throw httpError(404, "Payment pehle hi hata di gayi", "NOT_FOUND");

  res.json(summarize(updated));
});

exports.generateMonthFees = generateMonthFees;
