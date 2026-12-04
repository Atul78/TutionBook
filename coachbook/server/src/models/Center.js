const mongoose = require('mongoose');

const centerSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true, trim: true },
    city: { type: String, trim: true },
    language: { type: String, enum: ['hi', 'en'], default: 'hi' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Center', centerSchema);
