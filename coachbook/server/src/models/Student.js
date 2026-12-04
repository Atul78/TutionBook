const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true, index: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
    name: { type: String, required: true, trim: true },
    parentPhone: {
      type: String,
      required: true,
      match: [/^[6-9]\d{9}$/, 'Valid 10 digit phone number daalo'],
    },
    feeOverride: { type: Number, min: 0, default: null }, // null = batch ki fee
    joinedOn: { type: Date, default: Date.now },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
