const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  qty: { type: Number, required: true },
  unit: { type: String, enum: ['meter', 'kg', 'pcs'], default: 'meter' },
  rate: { type: Number, required: true },
  imageUrl: { type: String }
});

const challanSchema = new mongoose.Schema({
  challanNumber: { type: String, required: true, unique: true },
  party: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  items: [itemSchema],
  gstMode: { type: String, enum: ['Auto', 'Manual'], default: 'Auto' },
  cgst: { type: Number, default: 0 },
  sgst: { type: Number, default: 0 },
  igst: { type: Number, default: 0 },
  total: { type: Number, required: true },
  deliveryStatus: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  status: { type: String, enum: ['Challan', 'Invoice'], default: 'Challan' },
  paymentStatus: { type: String, enum: ['Pending', 'Partial', 'Paid'], default: 'Pending' },
  paymentMode: { type: String, enum: ['Cash', 'Bank', 'UPI', 'None'], default: 'None' },
  paidAmount: { type: Number, default: 0 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Challan', challanSchema);
