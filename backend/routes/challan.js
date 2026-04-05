const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Challan = require('../models/Challan');
const Contact = require('../models/Contact');

// Helper function to calculate GST
const calculateGST = (total, gstMode, cgst, sgst) => {
  if (gstMode === 'Manual') {
    return { cgst, sgst, igst: 0, totalGST: cgst + sgst };
  }
  // Auto mode: 2.5% CGST + 2.5% SGST
  const autoRate = 0.025;
  const calculatedCGST = parseFloat((total * autoRate).toFixed(2));
  const calculatedSGST = parseFloat((total * autoRate).toFixed(2));
  return { cgst: calculatedCGST, sgst: calculatedSGST, igst: 0, totalGST: calculatedCGST + calculatedSGST };
};

// Get single challan
router.get('/:id', async (req, res) => {
  try {
    const challan = await Challan.findById(req.params.id).populate('party');
    if (!challan) return res.status(404).json({ error: 'Challan not found' });
    res.json(challan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const resolveParty = async (partyData, phone) => {
  if (!partyData) throw new Error('Party is required');

  if (typeof partyData === 'string' && mongoose.Types.ObjectId.isValid(partyData)) {
    const existingContact = await Contact.findById(partyData);
    if (!existingContact) throw new Error('Party not found');
    return existingContact;
  }

  const name = typeof partyData === 'string' ? partyData.trim() : (partyData.name?.trim() || '');
  const ownerName = typeof partyData === 'object' ? (partyData.ownerName?.trim() || '') : '';
  const mobile = typeof partyData === 'object' ? (partyData.phone?.trim() || phone?.trim() || '') : (phone?.trim() || '');

  if (!name) throw new Error('Party company name is required');

  let existingContact = null;
  if (mobile) {
    existingContact = await Contact.findOne({ type: 'party', phone: mobile });
  }
  if (!existingContact) {
    existingContact = await Contact.findOne({ type: 'party', name });
  }

  if (existingContact) {
    if (mobile && !existingContact.phone) existingContact.phone = mobile;
    if (ownerName && !existingContact.ownerName) existingContact.ownerName = ownerName;
    await existingContact.save();
    return existingContact;
  }

  const contact = new Contact({
    name,
    ownerName,
    phone: mobile,
    type: 'party'
  });
  await contact.save();
  return contact;
};

// Get all challans
router.get('/', async (req, res) => {
  try {
    const { status, paymentStatus, deliveryStatus } = req.query;
    let query = {};
    if (status) {
      const normalized = String(status).toLowerCase();
      if (['pending', 'completed'].includes(normalized)) query.deliveryStatus = normalized;
      else query.status = status;
    }
    if (deliveryStatus) query.deliveryStatus = deliveryStatus;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (req.query.party && mongoose.Types.ObjectId.isValid(req.query.party)) {
      query.party = req.query.party;
    }
    
    const challans = await Challan.find(query)
      .populate('party', 'name phone ownerName')
      .sort({ date: -1 });
    res.json(challans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create challan
router.post('/', async (req, res) => {
  try {
    const { party, items, gstMode, cgst, sgst, total, mobile } = req.body;
    
    // Validation
    if (!items || !Array.isArray(items) || items.length === 0 || !total) {
      return res.status(400).json({ error: 'Items and total are required' });
    }

    const resolvedParty = await resolveParty(party, mobile);

    // Generate unique challan number
    const count = await Challan.countDocuments();
    const challanNumber = `CH-${Date.now()}-${count + 1}`;

    // Calculate GST
    const gstData = calculateGST(total, gstMode || 'Auto', cgst || 0, sgst || 0);

    const challan = new Challan({
      challanNumber,
      party: resolvedParty._id,
      items,
      gstMode: gstMode || 'Auto',
      ...gstData,
      total: parseFloat(total),
      deliveryStatus: 'pending',
      status: 'Challan',
      paymentStatus: 'Pending'
    });

    await challan.save();
    const populated = await challan.populate('party', 'name phone ownerName');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update challan / Convert to invoice / Update payment
router.put('/:id', async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.body.status) {
      const normalized = String(req.body.status).toLowerCase();
      if (['pending', 'completed'].includes(normalized)) {
        updates.deliveryStatus = normalized;
        delete updates.status;
      }
    }
    if (req.body.deliveryStatus) {
      updates.deliveryStatus = req.body.deliveryStatus;
    }

    if (updates.party && typeof updates.party !== 'string') {
      const resolvedParty = await resolveParty(updates.party, req.body.mobile);
      updates.party = resolvedParty._id;
    }

    const challan = await Challan.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate('party', 'name phone ownerName');
    
    if (!challan) return res.status(404).json({ error: 'Challan not found' });
    res.json(challan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Patch challan for status or partial updates
router.patch('/:id', async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.body.status) {
      const normalized = String(req.body.status).toLowerCase();
      if (['pending', 'completed'].includes(normalized)) {
        updates.deliveryStatus = normalized;
        delete updates.status;
      }
    }
    if (req.body.deliveryStatus) {
      updates.deliveryStatus = req.body.deliveryStatus;
    }

    if (updates.party && typeof updates.party !== 'string') {
      const resolvedParty = await resolveParty(updates.party, req.body.mobile);
      updates.party = resolvedParty._id;
    }

    const challan = await Challan.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).populate('party', 'name phone ownerName');

    if (!challan) return res.status(404).json({ error: 'Challan not found' });
    res.json(challan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete challan
router.delete('/:id', async (req, res) => {
  try {
    const challan = await Challan.findByIdAndDelete(req.params.id);
    if (!challan) return res.status(404).json({ error: 'Challan not found' });
    res.json({ message: 'Challan deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update payment status and amount
router.post('/:id/payment', async (req, res) => {
  try {
    const { paidAmount, paymentMode, paymentStatus } = req.body;
    
    const challan = await Challan.findByIdAndUpdate(
      req.params.id,
      {
        paidAmount: parseFloat(paidAmount),
        paymentMode,
        paymentStatus: paymentStatus || 'Partial'
      },
      { new: true }
    ).populate('party');
    
    if (!challan) return res.status(404).json({ error: 'Challan not found' });
    res.json(challan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
