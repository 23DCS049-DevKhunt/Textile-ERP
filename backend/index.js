const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employee');
const challanRoutes = require('./routes/challan');
const purchaseRoutes = require('./routes/purchase');
const dashboardRoutes = require('./routes/dashboard');
const contactRoutes = require('./routes/contact');
const reportRoutes = require('./routes/reports');

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/challans', challanRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/party', contactRoutes);
app.use('/api/reports', reportRoutes);

// Basic Route for test
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'TextileHisab API is running smoothly' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
