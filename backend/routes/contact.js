const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// Get all contacts
router.get('/', async (req, res) => {
  try {
    const { type, q } = req.query;
    let query = { active: true };
    if (type) query.type = type; // Filter by 'party' or 'dealer'
    if (q) {
      const searchRegex = new RegExp(q, 'i');
      query.$or = [
        { name: searchRegex },
        { ownerName: searchRegex },
        { phone: searchRegex }
      ];
    }
    
    const contacts = await Contact.find(query).sort({ name: 1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search contacts by query
router.get('/search', async (req, res) => {
  try {
    const { type, q } = req.query;
    let query = { active: true };
    if (type) query.type = type;
    if (q) {
      const searchRegex = new RegExp(q, 'i');
      query.$or = [
        { name: searchRegex },
        { ownerName: searchRegex },
        { phone: searchRegex }
      ];
    }
    const contacts = await Contact.find(query).sort({ name: 1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single contact
router.get('/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create contact
router.post('/', async (req, res) => {
  try {
    const { name, type, phone, email, address } = req.body;
    
    // Validation
    if (!name || !type) {
      return res.status(400).json({ error: 'Name and type are required' });
    }
    
    const contact = new Contact({ name, type, phone, email, address });
    await contact.save();
    res.status(201).json(contact);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update contact
router.put('/:id', async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete contact (soft delete when challans exist)
router.delete('/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });

    const challanCount = await require('../models/Challan').countDocuments({ party: contact._id });
    const pendingCount = await require('../models/Challan').countDocuments({ party: contact._id, deliveryStatus: { $ne: 'completed' } });
    if (pendingCount > 0) {
      return res.status(400).json({ error: 'Party has pending challans and cannot be deleted.' });
    }

    if (challanCount > 0) {
      contact.active = false;
      await contact.save();
      return res.json({ message: 'Party hidden from party list; completed challans remain intact.' });
    }

    await contact.deleteOne();
    res.json({ message: 'Contact deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
