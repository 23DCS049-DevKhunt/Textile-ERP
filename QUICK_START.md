# TextileHisab - Quick Start (5 Minutes)

## Step 1: Start MongoDB
Choose one method:

### Option A: MongoDB Cloud (Easiest)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Copy connection string
5. Add to backend/.env as MONGO_URI

### Option B: Local MongoDB
```bash
# Windows: Download and install from https://www.mongodb.com/try/download/community
# Mac: brew install mongodb-community
# Linux: sudo apt-get install mongodb

# Then start it:
# Windows: mongod.exe
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

---

## Step 2: Backend Setup (2 minutes)

```bash
# Open terminal/CMD
cd backend

# Install
npm install

# Setup environment
# Edit .env file with your MongoDB URL
# Example: MONGO_URI=mongodb://127.0.0.1:27017/textilehisab

# Start
npm run dev
```

**Wait for:** `Server running on port 5000`

---

## Step 3: Frontend Setup (in NEW terminal)

```bash
cd frontend

# Install
npm install

# Start
npm run dev
```

**Wait for:** `➜  Local:   http://localhost:5173/`

---

## Step 4: Open Browser

Go to: **http://localhost:5173**

---

## Step 5: First Login

1. **Email:** Enter any email (system creates account)
2. **Password:** Enter any password (gets saved securely)
3. **Click Login**
4. ✅ You're in!

---

## Step 6: Create First Party

Parties are customers you send goods to.

1. Need to add via MongoDB first time
2. In MongoDB, add to `contacts` collection:

```json
{
  "name": "ABC Textiles",
  "type": "party",
  "phone": "9876543210",
  "email": "abc@textiles.com"
}
```

Or create Dealer first:
```json
{
  "name": "XYZ Supplier",
  "type": "dealer",
  "phone": "9876543210"
}
```

---

## Step 7: Test It Out

### Create a Challan
1. Click **Challans** → **New Challan**
2. Select Party
3. Add Item:
   - Name: "Cotton Shirt"
   - Qty: 100
   - Unit: "pcs"
   - Rate: 50
4. Total auto-calculates
5. Save

### Add Employee
1. Click **Employees** → **Add Employee**
2. Name: "Raj Kumar"
3. Phone: "9876543210"
4. Shift: "day"
5. Salary: "5000"
6. Save

### Record Purchase
1. Click **Purchases** → **New Purchase**
2. Select Dealer (or create one first)
3. **Upload invoice image** (mandatory!)
4. Add Item: Beads, Qty: 50, Price: 100
5. Save

### View Dashboard
1. Click **Dashboard**
2. See all your stats

---

## 🎯 Common Tasks

### Add Money Received
1. Go to **Challans**
2. Click **Edit** on a challan
3. Update "Payment Status" to "Paid" or "Partial"
4. Enter "Paid Amount"
5. Save

### Log Employee Work
1. Go to **Employees**
2. Click **Work** button
3. Enter:
   - Date: Today
   - Stitches: 500
   - Bonus: 100
   - Advance: 1000
4. Save
5. System auto-calculates remaining salary

### Change Settings
1. Click **Settings**
2. Update company name, address, GST
3. Save

---

## 🔧 Troubleshooting

### "Cannot connect to MongoDB"
- ✅ Start MongoDB service first
- ✅ Check MONGO_URI in .env is correct
- ✅ Wait 10 seconds, refresh browser

### "Port 5000 already in use"
```bash
# Kill the process
# Windows: taskkill /PID 1234 /F
# Mac/Linux: kill -9 PID
```

### "Login not working"
- ✅ Clear browser cache (Ctrl+Shift+Delete)
- ✅ Check backend is running (should say "port 5000")
- ✅ Refresh page

### "Image upload failed"
- ✅ Check file size (must be < 10MB)
- ✅ File must be: JPG, PNG, GIF
- ✅ Check /uploads/purchases folder exists

---

## 📱 Access From Phone

For local network access:

1. Find your computer's IP:
   - Windows: Open CMD, type `ipconfig`, find IPv4
   - Mac: System Preferences → Network
   - Linux: `ifconfig`

2. On phone, go to: `http://YOUR_IP:5173`

---

## 🆘 Need Help?

1. **Check error in browser console** (F12)
2. **Check backend terminal** for errors
3. **Restart both** (Ctrl+C and npm run dev again)
4. **Clear cache** (Ctrl+Shift+Delete)
5. **Check MongoDB** is running

---

## ✅ You're All Set!

Your complete textile business management system is ready.

**Features Available:**
- ✅ Create & track sales (Challans)
- ✅ Manage employees & payroll
- ✅ Record supplier purchases
- ✅ View business analytics
- ✅ Secure login & password reset

**Next:** Create some dummy data and explore!

---

## 📖 Full Documentation

For detailed setup, visit:
- **README.md** - Complete features
- **SETUP_GUIDE.md** - Detailed guide
- **TextileHisab_Project_Details.txt** - Business logic

Enjoy! 🎉
