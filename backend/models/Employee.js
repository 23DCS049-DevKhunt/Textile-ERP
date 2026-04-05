const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  number: { type: String, required: true },
  shift: { type: String, enum: ['day', 'night'], default: 'day' },
  salary: { type: Number, required: true, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
