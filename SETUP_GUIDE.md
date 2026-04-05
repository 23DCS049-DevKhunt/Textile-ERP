# TextileHisab ERP - Complete Setup & Deployment Guide

## Overview
TextileHisab is a comprehensive Enterprise Resource Planning (ERP) system designed specifically for textile businesses to manage:
- **Challans (Sales Invoices)** - Track goods sent to parties
- **Employee Management** - Payroll, daily work tracking, salaries
- **Purchase Management** - Supplier purchases with invoice tracking
- **Dashboard Analytics** - Real-time business metrics

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (local or cloud)
- npm or yarn

### Step 1: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file and configure
cp .env.example .env
# Edit .env with your credentials
```

**Backend .env Configuration:**
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/textilehisab
JWT_SECRET=your_secret_key_here_change_this
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
NODE_ENV=development
```

### Step 2: Start Backend
```bash
npm run dev
```
Backend will run on `http://localhost:5000`

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
Frontend will run on `http://localhost:5173`

---

## 📋 Project Folder Structure

```
TextileHisab/
├── backend/
│   ├── routes/              # API endpoints
│   ├── models/              # MongoDB schemas
│   ├── middleware/          # Auth & validation
│   ├── config/              # Database config
│   ├── uploads/             # File storage
│   ├── index.js             # Main server
│   ├── package.json
│   └── .env                 # Environment variables
│
└── frontend/
    ├── src/
    │   ├── pages/           # Page components
    │   ├── components/      # Reusable components
    │   ├── assets/          # Images & icons
    │   ├── App.jsx          # Main app
    │   └── main.jsx         # Entry point
    ├── package.json
    └── vite.config.js
```

---

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password/:token` - Reset password

### Challans (Sales Invoices)
- `GET /api/challans` - Get all challans
- `GET /api/challans/:id` - Get specific challan
- `POST /api/challans` - Create challan
- `PUT /api/challans/:id` - Update challan
- `DELETE /api/challans/:id` - Delete challan
- `POST /api/challans/:id/payment` - Record payment

### Employees
- `GET /api/employees` - All employees
- `POST /api/employees` - Add employee
- `PUT /api/employees/:id` - Edit employee
- `DELETE /api/employees/:id` - Delete employee
- `GET /api/employees/:id/work` - Work history
- `POST /api/employees/:id/work` - Add work record
- `GET /api/employees/:id/salary-summary` - Salary report

### Contacts (Parties & Dealers)
- `GET /api/contacts` - All contacts
- `POST /api/contacts` - Add contact
- `PUT /api/contacts/:id` - Edit contact
- `DELETE /api/contacts/:id` - Delete contact

### Purchases
- `GET /api/purchases` - All purchases
- `POST /api/purchases` - Create purchase (with image)
- `PUT /api/purchases/:id` - Update purchase
- `DELETE /api/purchases/:id` - Delete purchase

### Dashboard
- `GET /api/dashboard` - Analytics & statistics

---

## 💾 Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  companyName: String,
  address: String,
  gst: String,
  password: String (hashed),
  resetPasswordToken: String,
  resetPasswordExpire: Date
}
```

### Contact (Party/Dealer)
```javascript
{
  name: String,
  type: String ('party' or 'dealer'),
  phone: String,
  email: String,
  address: String,
  lastRate: Number
}
```

### Challan
```javascript
{
  challanNumber: String (unique),
  party: ObjectId (ref: Contact),
  items: [{
    name: String,
    qty: Number,
    unit: String,
    rate: Number
  }],
  total: Number,
  gstMode: String ('Auto' or 'Manual'),
  cgst: Number,
  sgst: Number,
  status: String ('Challan' or 'Invoice'),
  paymentStatus: String ('Pending', 'Partial', 'Paid'),
  paymentMode: String,
  paidAmount: Number,
  date: Date
}
```

### Employee
```javascript
{
  name: String,
  number: String,
  shift: String ('day' or 'night'),
  salary: Number,
  createdAt: Date
}
```

### EmployeeWork (Daily tracking)
```javascript
{
  employee: ObjectId (ref: Employee),
  date: Date,
  stitchNumber: Number,
  bonus: Number,
  advanceSalary: Number,
  createdAt: Date
}
```

### PurchaseChallan
```javascript
{
  dealer: ObjectId (ref: Contact),
  items: [{
    name: String,
    qty: Number,
    price: Number
  }],
  imageUrl: String (path to uploaded invoice),
  total: Number,
  paymentStatus: String ('Pending', 'Partial', 'Paid'),
  date: Date
}
```

---

## 🔐 Key Features Implemented

### ✅ Authentication
- User login with JWT tokens
- Forgot password email flow
- Password reset with secure tokens
- LocalStorage token management

### ✅ Challan Management
- Create/Edit/Delete challans
- Smart GST calculation (Auto 5% or Manual)
- Multiple items per challan
- Payment status tracking (Pending/Partial/Paid)
- Auto-generated challan numbers

### ✅ Employee Payroll
- Employee profiles with salary info
- Daily work tracking (stitches, bonuses, advances)
- Automatic pending salary calculation
- Formula: (Base Salary + Total Bonus) - Total Advances

### ✅ Purchase Tracking
- Mandatory invoice image upload
- Dealer management
- Multiple items per purchase
- Payment status tracking
- File storage in /uploads/purchases

### ✅ Dashboard Analytics
- Total revenue (paid)
- Pending payments due
- Recent challans count
- Employee count
- Stitch tracking
- Payment status breakdown

---

## 🎨 Frontend Components

### Pages
- **Dashboard** - Analytics and KPIs
- **Challans** - Sales invoice management
- **Employees** - Staff & payroll management
- **Purchases** - Supplier purchase tracking
- **Settings** - User & company settings
- **Login** - Authentication

### Reusable Components
- **Modal** - Popup dialogs with animations
- **Table** - Data table with actions
- **Form** - Form builder with validation
- **Alert** - Status notifications

---

## 🚀 Deployment Guide

### Deploy Backend (Heroku/Railway)

1. **Create database** on MongoDB Atlas
2. **Update .env** with production credentials
3. **Push to Heroku:**
   ```bash
   heroku login
   git push heroku main
   ```

### Deploy Frontend (Vercel/Netlify)

1. **Build frontend:**
   ```bash
   npm run build
   ```
2. **Deploy to Vercel:**
   ```bash
   npm install -g vercel
   vercel
   ```

---

## 📱 Usage Guide for Father

### 1. Login
- Email: Any email (auto-creates account first time)
- Password: Any password (auto-hashes and stores)

### 2. Create Party/Dealer
- Go to backend console and add contacts manually, OR
- Contacts will be created as needed

### 3. Create Challan
- Click "New Challan"
- Select Party
- Add items (name, qty, unit, rate)
- Auto-calculates total and GST
- Save

### 4. Track Employees
- Add employee name, phone, shift, salary
- Click "Work" to log daily records
- Enter stitches, bonuses, advances
- System auto-calculates pending salary

### 5. Record Purchases
- Click "New Purchase"
- Select Dealer
- Upload invoice image
- Add items and total
- Save

### 6. View Dashboard
- See total revenue, pending payments
- View recent challans
- See employee & purchase stats

---

## 🔧 Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Start MongoDB service
```bash
# Windows
mongod.exe

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### CORS Error
- Frontend and backend must be on different ports
- Backend CORS is enabled for localhost:5173

### File Upload Issues
- Ensure `/uploads/purchases` directory exists
- Check file permissions
- Max file size: 10MB

---

## 📊 Business Logic

### Salary Calculation
**Pending Salary = Base Salary + Total Bonuses - Total Advances**

Example:
- Base Salary: ₹5,000
- Total Bonus (5 days @ ₹200): ₹1,000
- Total Advances: ₹2,000
- **Pending: ₹4,000**

### GST Logic
**Auto Mode (Default):**
- CGST: 2.5%
- SGST: 2.5%
- Total: 5%

**Example:**
- Subtotal: ₹1,000
- CGST (2.5%): ₹25
- SGST (2.5%): ₹25
- **Total GST: ₹50**

---

## 🎓 Interview Points (For Your Father)

1. **"What does TextileHisab do?"**
   - Complete business management system for textile shop
   - Tracks sales (Challans), employees, purchases, payments

2. **"How does salary calculation work?"**
   - Automatic based on daily work logs
   - Considers bonuses and advances
   - Calculates balance due

3. **"How are purchases tracked?"**
   - Must upload invoice image (mandatory)
   - Tracks items, cost, payment status
   - Easy reference for supplier billing

4. **"Is it secure?"**
   - Passwords hashed with bcrypt
   - JWT tokens for authentication
   - Email-based password reset

---

## 📞 Support & Updates

For issues or feature requests, maintain this system with:
- Regular database backups
- Update dependencies monthly
- Monitor error logs
- Add new contacts as needed

---

**Version:** 1.0.0  
**Last Updated:** April 2026  
**Status:** Production Ready
