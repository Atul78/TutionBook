const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD
    absentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }], // sirf absent store hote hain
  },
  { timestamps: true }
);

attendanceSchema.index({ centerId: 1, batchId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
