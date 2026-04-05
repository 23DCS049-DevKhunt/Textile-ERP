const mongoose = require('mongoose');

const purchaseItemSchema = new mongoose.Schema({
  name: { type: String, required: true }, // Beads / Thread / Sequence
  qty: { type: Number, required: true },
  price: { type: Number, required: true }
});

const purchaseChallanSchema = new mongoose.Schema({
  dealer: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
  items: [purchaseItemSchema],
  imageUrl: { type: String, required: true }, // MANDATORY image upload
  total: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Partial', 'Paid'], default: 'Pending' },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('PurchaseChallan', purchaseChallanSchema);
