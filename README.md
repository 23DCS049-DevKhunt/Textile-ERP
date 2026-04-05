# TextileHisab ERP System

<div align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/badge/status-production%20ready-brightgreen.svg" alt="Status">
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="License">
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white" alt="Tailwind CSS">
</div>

<h1 align="center">🧵 TextileHisab ERP System</h1>

<p align="center">
  A complete, production-ready <strong>Enterprise Resource Planning (ERP)</strong> system built for textile businesses. Manage sales (Challans), employees, payroll, and supplier purchases all in one place.
</p>

<div align="center">
  <img src="https://via.placeholder.com/800x400/4F46E5/FFFFFF?text=Screenshot+Coming+Soon" alt="Application Screenshot" width="800">
</div>

---

## 📋 Table of Contents

- [🎯 Features](#-features)
- [🛠 Tech Stack](#-tech-stack)
- [📋 Prerequisites](#-prerequisites)
- [🚀 Installation & Setup](#-installation--setup)
- [📚 Usage Guide](#-usage-guide)
- [📁 Project Structure](#-project-structure)
- [🔌 API Endpoints Reference](#-api-endpoints-reference)
- [💾 Database Models](#-database-models)
- [🔐 Security Features](#-security-features)
- [🚀 Build & Deploy](#-build--deploy)
- [📊 Key Calculations](#-key-calculations)
- [🐛 Troubleshooting](#-troubleshooting)
- [📈 Performance Tips](#-performance-tips)
- [🎓 Learning Resources](#-learning-resources)
- [📞 Support](#-support)
- [💡 Future Enhancements](#-future-enhancements)
- [📄 License](#-license)
- [👨‍💼 For Your Father](#-for-your-father)

---

## 🎯 Features

### 📊 Dashboard & Analytics
- Real-time revenue tracking
- Pending payment overview
- Employee statistics
- Purchase analytics
- Visual metrics with charts

### 🧾 Challan Management
- Create sales invoices (Challans)
- Track payment status (Pending/Partial/Paid)
- Smart GST calculation (Auto or Manual)
- Multiple items per challan
- Auto-generated ref numbers

### 👥 Employee Management
- Employee profiles with salary info
- Daily work logging system
  - Stitch count tracking
  - Daily bonus allocation
  - Advance salary deductions
- Automatic pending salary calculation
- Work history tracking

### 🛍️ Purchase Management
- Supplier/Dealer tracking
- Purchase invoices with mandatory image upload
- Item-level cost tracking
- Payment status management
- Digital invoice storage

### 🔐 Authentication & Security
- Secure JWT-based login
- Forgot password with email reset
- Bcrypt password hashing
- Protected API routes
- Session management

---

## 🛠 Tech Stack

### Backend
- **Node.js** - Server runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Token-based auth
- **Bcryptjs** - Password hashing
- **Multer** - File uploads
- **Nodemailer** - Password reset emails

### Frontend
- **React 19** - UI library
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Axios** - HTTP client
- **Lucide React** - Icons
- **React Router** - Navigation

---

## 📋 Prerequisites

- **Node.js** v16 or higher
- **MongoDB** (local or MongoDB Atlas cloud)
- **npm** or yarn
- **Git** for version control

---

## 🚀 Installation & Setup

### 1. Clone & Navigate
```bash
git clone <repository-url>
cd TextileHisab_Project
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Configure .env with your database
# PORT=5000
# MONGO_URI=mongodb+srv://your-username:password@cluster.mongodb.net/textilehisab
# JWT_SECRET=your_secret_key
```

### 3. Start Backend
```bash
npm run dev
```
✅ Backend runs on `http://localhost:5000`

### 4. Frontend Setup (in new terminal)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
✅ Frontend runs on `http://localhost:5173`

### 5. Access Application
Open browser to `http://localhost:5173`

---

## 📚 Usage Guide

### First Time Login
1. Go to Login page
2. Enter any email address
3. Enter desired password
4. System auto-creates account first time
5. Subsequent logins use same credentials

### Create a Party (Customer)
1. Need to create parties before making challans
2. In backend, create contact with type: "party"
3. Or through admin interface if you add it

### Create a Challan
1. Click "Challans" → "New Challan"
2. Select Party name
3. Add items:
   - Item name
   - Quantity & unit
   - Rate per unit
4. System calculates:
   - Subtotal
   - CGST (2.5%)
   - SGST (2.5%)
   - Final total
5. Save challan

### Track Employee Salary
1. Click "Employees" → "Add Employee"
2. Enter name, phone, shift, base salary
3. Click "Work" button to log daily work:
   - Date of work
   - Stitches completed
   - Daily bonus
   - Advance salary
4. System auto-calculates: (Base + Bonuses) - Advances

### Record Purchases
1. Click "Purchases" → "New Purchase"
2. Select Dealer
3. **MANDATORY:** Upload invoice image
4. Add items with prices
5. Save purchase

### View Analytics
- Dashboard shows:
  - Total revenue collected
  - Pending payment amount
  - Recent transaction count
  - Employee stats
  - Total stitches

---

## 📁 Project Structure

```
TextileHisab/
│
├── backend/
│   ├── routes/              # API endpoints
│   │   ├── auth.js         # Authentication
│   │   ├── challan.js      # Sales invoices
│   │   ├── employee.js     # Employee management
│   │   ├── purchase.js     # Purchase Orders
│   │   ├── contact.js      # Parties & dealers
│   │   └── dashboard.js    # Analytics
│   │
│   ├── models/              # Database schemas
│   │   ├── User.js
│   │   ├── Contact.js
│   │   ├── Challan.js
│   │   ├── Employee.js
│   │   ├── EmployeeWork.js
│   │   └── PurchaseChallan.js
│   │
│   ├── middleware/
│   │   └── auth.js         # JWT protection
│   │
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   │
│   ├── uploads/
│   │   └── purchases/      # Invoice images storage
│   │
│   ├── index.js            # Server entry point
│   ├── package.json
│   ├── .env                # Config (privat)
│   └── .env.example        # Config template
│
└── frontend/
    ├── src/
    │   ├── pages/          # Page components
    │   │   ├── Dashboard.jsx
    │   │   ├── Challans.jsx
    │   │   ├── Employees.jsx
    │   │   ├── Purchases.jsx
    │   │   ├── Settings.jsx
    │   │   ├── Login.jsx
    │   │   └── ResetPassword.jsx
    │   │
    │   ├── components/     # Reusable components
    │   │   ├── Layout.jsx
    │   │   ├── Modal.jsx
    │   │   ├── Table.jsx
    │   │   ├── Form.jsx
    │   │   └── Alert.jsx
    │   │
    │   ├── App.jsx         # Main app with routing
    │   ├── main.jsx        # Entry point
    │   └── index.css       # Global styles
    │
    ├── public/             # Static assets
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

---

## 🔌 API Endpoints Reference

### Authentication (No Auth Required)
```
POST   /api/auth/login
POST   /api/auth/forgot-password
POST   /api/auth/reset-password/:token
```

### Challans (Sales Invoices)
```
GET    /api/challans
GET    /api/challans/:id
POST   /api/challans
PUT    /api/challans/:id
DELETE /api/challans/:id
POST   /api/challans/:id/payment
```

### Employees & Payroll
```
GET    /api/employees
GET    /api/employees/:id
POST   /api/employees
PUT    /api/employees/:id
DELETE /api/employees/:id
GET    /api/employees/:id/work
POST   /api/employees/:id/work
PUT    /api/employees/:empId/work/:workId
DELETE /api/employees/:empId/work/:workId
GET    /api/employees/:id/salary-summary
```

### Contacts (Parties & Dealers)
```
GET    /api/contacts
GET    /api/contacts/:id
POST   /api/contacts
PUT    /api/contacts/:id
DELETE /api/contacts/:id
```

### Purchases
```
GET    /api/purchases
GET    /api/purchases/:id
POST   /api/purchases (multipart/form-data)
PUT    /api/purchases/:id
DELETE /api/purchases/:id
```

### Dashboard
```
GET    /api/dashboard
```

---

## 💾 Database Models

### User
- Email authentication
- Password (bcrypt hashed)
- Company info
- GST number

### Contact
- Type: "party" or "dealer"
- Phone, email, address
- Last rate for quick recalculation

### Challan
- Unique invoice number
- Linked party
- Line items with quantities
- GST calculation
- Payment tracking

### Employee
- Name, phone, shift
- Base salary
- Work history references

### EmployeeWork
- Daily stitch count
- Bonuses
- Advance salary deductions
- Auto-linked to employee

### PurchaseChallan
- Dealer reference
- Invoice image (mandatory)
- Line items with costs
- Payment status

---

## 🔐 Security Features

✅ **Password Security**
- Bcrypt hashing with salt
- No plain text storage

✅ **API Authentication**
- JWT token-based
- 30-day expiration
- LocalStorage persistence

✅ **Protected Routes**
- Frontend: Token check before navigation
- Backend: Middleware validation

✅ **File Upload Security**
- Multer validation
- Image files only
- 10MB size limit
- Stored in secure directory

✅ **Password Reset**
- Email-based tokens
- 10-minute expiration
- Secure hash comparison

---

## 🚀 Build & Deploy

### Build Frontend Production Bundle
```bash
cd frontend
npm run build
# Creates optimized /dist folder
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
netlify deploy --prod --dir=dist
```

### Deploy Backend to Heroku
```bash
heroku login
heroku create your-app-name
git push heroku main
```

### Set Production Environment Variables
```bash
# On hosting platform, set:
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/textilehisab
JWT_SECRET=production_secret_key_here
NODE_ENV=production
```

---

## 📊 Key Calculations

### Salary Formula
```javascript
Pending Salary = (Base Salary + Total Bonuses) - Total Advances
```

Example:
- Base: ₹5,000
- Bonuses: ₹1,500
- Advances: ₹1,000
- **Pending: ₹5,500**

### GST Calculation (Auto Mode)
```javascript
CGST = Subtotal × 2.5%
SGST = Subtotal × 2.5%
Total GST = CGST + SGST

Final Total = Subtotal + Total GST
```

### Payment Status Logic
```
Paid: paidAmount >= total
Partial: paidAmount > 0 && paidAmount < total
Pending: paidAmount === 0
```

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB service is running
- Check MONGO_URI in .env is correct
- Verify network access in MongoDB Atlas

### Port 5000 Already in Use
```bash
# Find process using port
lsof -ti:5000 | xargs kill -9
```

### CORS Errors
- Frontend must be on `localhost:5173`
- Backend must be on `localhost:5000`
- CORS is configured for development

### Image Upload Not Working
- Ensure `/uploads/purchases` directory exists
- Check file size (max 10MB)
- Only image files allowed (jpg, png, gif)

### Token Expired
- Clear LocalStorage
- Login again to get new token
- Token valid for 30 days

---

## 📈 Performance Tips

1. **Database Indexing** - Index frequently queried fields
2. **Pagination** - Implement for large datasets
3. **Caching** - Cache dashboard stats
4. **Compression** - Enable gzip in Express
5. **CDN** - Serve static assets from CDN

---

## 🎓 Learning Resources

- **Node.js:** https://nodejs.org/docs/
- **Express.js:** https://expressjs.com/
- **MongoDB:** https://docs.mongodb.com/
- **React:** https://react.dev/
- **Tailwind CSS:** https://tailwindcss.com/docs

---

## 📞 Support

For issues, questions, or suggestions:
1. Check documentation thoroughly
2. Review error messages in console
3. Check MongoDB connection
4. Verify all .env variables are set
5. Restart both frontend and backend

---

## 💡 Future Enhancements

- [ ] PDF invoice export
- [ ] Excel data export
- [ ] SMS notifications
- [ ] Mobile app
- [ ] Multi-user support
- [ ] Advanced reporting
- [ ] Inventory management
- [ ] Customer portal

---

## 📄 License

ISC License - Free to use and modify

---

## 👨‍💼 For Your Father

This is your complete business management system. It's designed to be:
- **Easy to use** - Clean, simple interface
- **Secure** - Your data is protected
- **Reliable** - Works offline-capable with caching
- **Complete** - All features needed for textile business

**Support:** Keep the documentation and setup guide for reference.

---

**Version:** 1.0.0  
**Last Updated:** April 4, 2026  
**Status:** ✅ Production Ready
