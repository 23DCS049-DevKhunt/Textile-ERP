const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Setup real email transporter (replace with your SMTP settings)
let transporter;
async function initNodemailer() {
  // For production, use a real SMTP service like Gmail, SendGrid, etc.
  // Example for Gmail App Password:
  // transporter = nodemailer.createTransporter({
  //   service: 'gmail',
  //   auth: {
  //     user: process.env.EMAIL_USER,
  //     pass: process.env.EMAIL_APP_PASSWORD
  //   }
  // });

  // For demo purposes, still using Ethereal but you should replace this
  let testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  console.log('Email service initialized. For production, configure real SMTP in .env');
}
initNodemailer();

// Mock Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    // For this mockup, if user doesn't exist, we create them instantly with this password
    // In real app, they would have to register.
    let user = await User.findOne({ email });
    
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      user = await User.create({
        name: 'Demo Admin',
        email,
        companyName: 'TextileHisab Demo',
        address: 'Surat, India',
        password: hashedPassword
      });
    } else {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecret', { expiresIn: '30d' });
    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 mins
    await user.save();

    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
    const message = `You requested a password reset. Please go to this link to reset your password: \n\n ${resetUrl}`;

    try {
      const info = await transporter.sendMail({
        from: '"TextileHisab ERP" <noreply@textilehisab.com>',
        to: user.email,
        subject: 'Password Reset Token',
        text: message
      });
      console.log('Reset Email Sent: %s', nodemailer.getTestMessageUrl(info));
      
      // Sending URL in response just for demo purposes (so the user can click it locally)
      res.json({ success: true, message: 'Email sent successfully!', testUrl: nodemailer.getTestMessageUrl(info) });
    } catch (err) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      return res.status(500).json({ error: 'Email could not be sent' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset Password
router.post('/reset-password/:token', async (req, res) => {
  try {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ error: 'Invalid or expired token' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'supersecret', { expiresIn: '30d' });
    res.json({ success: true, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, companyName, address, gst } = req.body;
    const userId = req.user.id; // From auth middleware

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.name = name || user.name;
    user.companyName = companyName || user.companyName;
    user.address = address || user.address;
    user.gst = gst || user.gst;

    await user.save();

    res.json({ success: true, user: { name: user.name, email: user.email, companyName: user.companyName, address: user.address, gst: user.gst } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
