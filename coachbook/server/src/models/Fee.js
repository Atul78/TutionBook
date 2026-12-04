const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    date: { type: Date, default: Date.now },
    mode: { type: String, enum: ['cash', 'upi', 'other'], default: 'cash' },
  },
  { _id: true }
);

const feeSchema = new mongoose.Schema(
  {
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    month: { type: String, required: true, match: /^\d{4}-\d{2}$/ }, // YYYY-MM
    amountDue: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    payments: [paymentSchema],
  },
  { timestamps: true }
);

feeSchema.index({ studentId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Fee', feeSchema);
