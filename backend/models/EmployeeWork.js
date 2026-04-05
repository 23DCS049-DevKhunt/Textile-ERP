const mongoose = require('mongoose');

const employeeWorkSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: Date, default: Date.now },
  stitchNumber: { type: Number, default: 0 },
  bonus: { type: Number, default: 0 },
  advanceSalary: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('EmployeeWork', employeeWorkSchema);
