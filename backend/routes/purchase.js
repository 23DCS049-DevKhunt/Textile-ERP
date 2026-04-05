const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const PurchaseChallan = require('../models/PurchaseChallan');
const Contact = require('../models/Contact');

// Setup multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/purchases';
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Get all purchase challans
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) query.paymentStatus = status;
    
    const purchases = await PurchaseChallan.find(query)
      .populate('dealer', 'name phone')
      .sort({ date: -1 });
    res.json(purchases);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single purchase
router.get('/:id', async (req, res) => {
  try {
    const purchase = await PurchaseChallan.findById(req.params.id)
      .populate('dealer');
    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });
    res.json(purchase);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create purchase challan
router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Invoice image is required' });
    }

    let items;
    // ensure items is properly parsed if we get formData
    if (typeof req.body.items === 'string') {
      items = JSON.parse(req.body.items);
    } else {
      items = req.body.items;
    }

    // Validation
    if (!req.body.dealer || !items || !req.body.total) {
      return res.status(400).json({ error: 'Dealer, items, and total are required' });
    }

    const newPurchase = new PurchaseChallan({
      dealer: req.body.dealer,
      items: items || [],
      total: parseFloat(req.body.total),
      paymentStatus: req.body.paymentStatus || 'Pending',
      imageUrl: req.file ? `/uploads/purchases/${req.file.filename}` : ''
    });

    await newPurchase.save();
    const populated = await newPurchase.populate('dealer', 'name phone');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update purchase
router.put('/:id', async (req, res) => {
  try {
    const purchase = await PurchaseChallan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('dealer');
    
    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });
    res.json(purchase);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete purchase
router.delete('/:id', async (req, res) => {
  try {
    const purchase = await PurchaseChallan.findByIdAndDelete(req.params.id);
    if (!purchase) return res.status(404).json({ error: 'Purchase not found' });
    res.json({ message: 'Purchase deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
