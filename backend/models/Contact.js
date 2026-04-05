const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerName: { type: String, default: '' },
  type: { type: String, enum: ['party', 'dealer'], required: true },
  phone: { type: String },
  lastRate: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);
