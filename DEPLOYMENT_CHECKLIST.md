# TextileHisab - Deployment & Testing Checklist

## Pre-Deployment Testing Checklist

### ✅ Backend Testing

- [ ] **Database Connection**
  - [ ] MongoDB is running
  - [ ] .env MONGO_URI is correct
  - [ ] Database is accessible
  - [ ] Collections are created

- [ ] **API Endpoints**
  - [ ] POST /api/auth/login works
  - [ ] GET /api/challans returns data
  - [ ] POST /api/challans creates new
  - [ ] PUT /api/challans/:id updates
  - [ ] DELETE /api/challans/:id works
  - [ ] GET /api/employees returns data
  - [ ] POST /api/employees creates new
  - [ ] GET /api/contacts returns data
  - [ ] POST /api/purchases with image upload works
  - [ ] GET /api/dashboard returns stats

- [ ] **Authentication**
  - [ ] Login creates JWT token
  - [ ] Token is stored in localStorage
  - [ ] Forgot password sends email (or test link shown)
  - [ ] Reset password link works
  - [ ] Invalid credentials rejected

- [ ] **File Upload**
  - [ ] /uploads/purchases folder exists
  - [ ] Image upload saves file
  - [ ] Non-image files rejected
  - [ ] Large files (>10MB) rejected

- [ ] **Error Handling**
  - [ ] Invalid data returns 400 error
  - [ ] Missing auth token returns 401
  - [ ] Not found returns 404
  - [ ] Server errors return 500

### ✅ Frontend Testing

- [ ] **Login Page**
  - [ ] Can login with email/password
  - [ ] Error shown for invalid credentials
  - [ ] Token saved to localStorage
  - [ ] Redirect to dashboard after login
  - [ ] Logout clears token and redirects

- [ ] **Dashboard**
  - [ ] Loads without errors
  - [ ] Shows correct stats
  - [ ] Stats update when data changes
  - [ ] All cards render properly

- [ ] **Challans Page**
  - [ ] Lists all challans
  - [ ] Can create new challan
  - [ ] Can edit existing challan
  - [ ] Can delete challan (with confirmation)
  - [ ] Can view challan details
  - [ ] Items are added/removed correctly
  - [ ] Auto-calculates total
  - [ ] GST calculates correctly
  - [ ] Payment status updates work

- [ ] **Employees Page**
  - [ ] Lists all employees
  - [ ] Can create new employee
  - [ ] Can edit employee
  - [ ] Can delete employee
  - [ ] Can add work records
  - [ ] Work history displays
  - [ ] Salary summary shows correct calculations

- [ ] **Purchases Page**
  - [ ] Lists all purchases
  - [ ] Can create new purchase
  - [ ] Image upload is mandatory
  - [ ] Can edit purchase
  - [ ] Can delete purchase
  - [ ] Can view purchase details
  - [ ] Invoice image link works

- [ ] **Settings Page**
  - [ ] Can update user info
  - [ ] Can update company info
  - [ ] Changes are saved
  - [ ] Can change password
  - [ ] Logout works

- [ ] **Navigation**
  - [ ] All menu items work
  - [ ] Active link highlights
  - [ ] Can navigate between pages
  - [ ] Responsive on mobile

### ✅ UI/UX Testing

- [ ] **Styling**
  - [ ] Colors are correct (no broken CSS)
  - [ ] Tailwind classes apply properly
  - [ ] Responsive design works (mobile/tablet/desktop)
  - [ ] Font sizes readable
  - [ ] Spacing is correct

- [ ] **Forms**
  - [ ] Form fields are visible
  - [ ] Placeholders show
  - [ ] Required fields marked with *
  - [ ] Validation errors show
  - [ ] Submit buttons work

- [ ] **Animations**
  - [ ] Modal animations smooth
  - [ ] Page transitions smooth
  - [ ] Loading spinners show
  - [ ] No jank or lag

- [ ] **Icons**
  - [ ] All icons display
  - [ ] Icons are correct size
  - [ ] Icons are visible (right color)

### ✅ Security Testing

- [ ] **Password Security**
  - [ ] Passwords are hashed (verified in DB)
  - [ ] Cannot see plain password
  - [ ] Old password not required to change password (for demo)
  - [ ] Can reset via email

- [ ] **Token Security**
  - [ ] Token expires after 30 days
  - [ ] Invalid token rejected
  - [ ] Cannot access API without token
  - [ ] Logout removes token

- [ ] **Form Validation**
  - [ ] Empty fields rejected
  - [ ] Invalid email rejected
  - [ ] Required fields enforced
  - [ ] SQL injection prevented

---

## Deployment Steps

### 1. Backend Deployment (Heroku/Railway)

**Prepare:**
```bash
cd backend

# Remove node_modules if deploying
rm -rf node_modules

# Create Procfile if not exists
echo "web: node index.js" > Procfile

# Add to git
git add .
git commit -m "Prepare for deployment"
```

**Deploy to Heroku:**
```bash
# Install Heroku CLI
# Link repository
heroku login
heroku create your-app-name

# Set environment variables
heroku config:set MONGO_URI=your_production_mongo_uri
heroku config:set JWT_SECRET=your_production_secret
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

**Deploy to Railway:**
```bash
# Go to railway.app
# Connect GitHub
# Select repository
# Railway auto-deploys updates
```

### 2. Frontend Deployment (Vercel/Netlify)

**Update API URL:**
Before deployment, update `frontend/src/api.js`:
```javascript
const API_URL = 'https://your-backend-url.herokuapp.com/api';
```

**Build:**
```bash
cd frontend
npm run build
```

**Deploy to Vercel:**
```bash
npm install -g vercel
vercel --prod
```

**Deploy to Netlify:**
```bash
# Go to netlify.com
# Connect GitHub
# Select repository and build command: npm run build
# Deploy
```

### 3. Database Deployment (MongoDB Atlas)

**Setup:**
1. Go to mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Create database user
5. Get connection string
6. Add IP address to whitelist (or 0.0.0.0/0 for testing)
7. Use connection string in production .env

**Backup:**
```bash
# Download data regularly
mongodump --uri "mongodb+srv://user:pass@cluster.mongodb.net/textilehisab"
```

---

## Post-Deployment Verification

- [ ] **Frontend loads** at production URL
- [ ] **Login works** with production API
- [ ] **API calls** reach production backend
- [ ] **Database** connects and returns data
- [ ] **File uploads** work
- [ ] **SSL certificate** valid (HTTPS)
- [ ] **Performance** is acceptable (< 3s load time)
- [ ] **Mobile** view works
- [ ] **Manifest** is correct (PWA)

---

## Performance Optimization

- [ ] **Enable compression** in Express
- [ ] **Cache static assets** (images, CSS, JS)
- [ ] **Minify frontend** bundle (Vite does this)
- [ ] **Database indexes** on frequently queried fields
- [ ] **CDN** for static files (optional)
- [ ] **Image optimization** (resize, compress)

**Add to Backend (index.js):**
```javascript
const compression = require('compression');
app.use(compression());
```

---

## Monitoring & Maintenance

### Daily
- [ ] Check error logs
- [ ] Verify database is running
- [ ] Monitor server status

### Weekly
- [ ] Backup database
- [ ] Check disk usage
- [ ] Review API performance logs

### Monthly
- [ ] Update dependencies
- [ ] Security audit
- [ ] Performance review
- [ ] Customer feedback check

**Heroku Logs:**
```bash
heroku logs --tail --app your-app-name
```

**Monitor Database:**
```bash
# MongoDB Atlas dashboard
# Check storage usage
# Review query performance
```

---

## Troubleshooting Production Issues

### API 502 Bad Gateway
- Backend server crashed
- Check Heroku/Railway logs
- Restart dyno: `heroku restart -a app-name`

### Database Connection Timeout
- IP whitelist issue
- Add 0.0.0.0/0 to MongoDB Atlas
- Or add specific IP

### CORS Errors
- Frontend domain not in backend CORS
- Update backend CORS settings
- Redeploy backend

### Images Not Loading
- Check upload directory exists
- Verify file permissions
- Check file path in database

### Performance Issues
- Enable caching
- Optimize database queries
- Add indexes
- Upgrade server

---

## Security Checklist for Production

- [ ] **Environment Variables**
  - [ ] JWT_SECRET is strong and random
  - [ ] MONGO_URI is production database
  - [ ] No credentials in code

- [ ] **HTTPS**
  - [ ] SSL certificate installed
  - [ ] Redirect HTTP to HTTPS
  - [ ] Certificate auto-renews

- [ ] **Database**
  - [ ] Strong password set
  - [ ] IP whitelist configured
  - [ ] Backups enabled
  - [ ] Encryption at rest enabled

- [ ] **API Security**
  - [ ] Rate limiting enabled (optional)
  - [ ] CORS properly configured
  - [ ] Input validation on all endpoints
  - [ ] No sensitive data in logs

- [ ] **Code**
  - [ ] No console.log with sensitive data
  - [ ] Error messages don't expose internals
  - [ ] Dependencies up to date
  - [ ] No hardcoded secrets

---

## Rollback Plan

If deployment fails:

1. **Backend Issue:**
   ```bash
   heroku releases
   heroku rollback -a app-name
   ```

2. **Frontend Issue:**
   - Revert to previous build on Vercel/Netlify
   - Redeploy from git

3. **Database Issue:**
   - Restore from backup
   - ```bash
   mongorestore --uri "mongodb+srv://..." dump/
   ```

---

## Success Criteria

✅ **Project is production-ready when:**
- All tests pass
- No console errors
- Performance is acceptable
- Security checks pass
- Database backups work
- Monitoring in place
- Documentation complete
- Team trained on operation

---

**Created:** April 4, 2026  
**Last Updated:** April 4, 2026
