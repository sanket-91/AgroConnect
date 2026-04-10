# AgroSeva Connect - Quick Start & Testing Guide

**Last Updated:** February 8, 2026  
**Status:** ✅ Ready for Submission & Testing

---

## 🚀 QUICK START

### 1. Setup Database
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE agroseva_connect;

# Connect to new database
\c agroseva_connect

# Run schema
\i path/to/schema.sql

# Verify tables
\dt
```

Sample users created:
- **Admin:** admin@agroseva.com / password123
- **Shopkeeper:** rajesh@agroseva.com / password123  
- **Farmer:** farmer@agroseva.com / password123

### 2. Start Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
✅ Backend runs on `http://localhost:8080`

### 3. Serve Frontend
```bash
# Option 1: Python
cd frontend
python -m http.server 3000

# Option 2: Node
npm install -g http-server
http-server frontend -p 3000
```
✅ Frontend available at `http://localhost:3000`

---

## 🧪 TESTING SCENARIOS

### Scenario 1: New User Registration & Login
**Goal:** Register new account, verify redirect, login

1. Open `http://localhost:3000/frontend/pages/register.html`
2. Select "Farmer" or "Shopkeeper"
3. Fill form:
   - Name: `Test User`
   - Email: `testuser@gmail.com`
   - Phone: `9876543210`
   - District: `Nashik`
   - Password: `password123`
4. Click "Create Account"
   - ✅ Registration success toast
   - ✅ Auto-redirect to appropriate dashboard
5. Go back to `login.html`
6. Login with same email/password
   - ✅ Success toast
   - ✅ Redirect by role

### Scenario 2: Forgot Password Flow
**Goal:** Complete forgot→reset→login cycle

1. Open `http://localhost:3000/frontend/pages/login.html`
2. Click "Forgot Password?" link
3. Enter registered email: `testuser@gmail.com`
4. Click "Send Reset Link"
   - ✅ Success message: "If email exists, reset link sent"
5. Check backend console for reset token (logs)
6. Copy token and visit: `http://localhost:3000/frontend/pages/reset-password.html?token=<token>`
7. Enter new password: `newpassword456`
8. Confirm and click "Reset Password"
   - ✅ Success message
   - ✅ Redirect to login
9. Login with new password
   - ✅ Login succeeds

### Scenario 3: Role-Based Access Control
**Goal:** Verify pages are protected by role

1. **As non-authenticated user:**
   - Try to access `/pages/admin-dashboard.html`
   - ✅ Redirected to login
   - ✅ URL blocked by requireAuth()

2. **As Farmer (USER):**
   - Login with farmer@agroseva.com
   - ✅ Redirect to `/pages/shop-listing.html`
   - Try to access `/pages/admin-dashboard.html`
   - ✅ Access denied toast
   - ✅ Redirected back to shop-listing
   - ✅ Cannot access `/pages/shopkeeper-dashboard.html`

3. **As Shopkeeper:**
   - Login with rajesh@agroseva.com
   - ✅ Redirect to `/pages/shopkeeper-dashboard.html`
   - Try to access `/pages/admin-dashboard.html`
   - ✅ Access denied toast
   - ✓ Cannot access other role pages

4. **As Admin:**
   - Login with admin@agroseva.com
   - ✅ Redirect to `/pages/admin-dashboard.html`
   - Can access all URLs

### Scenario 4: Logout & Browser Back-Button Protection
**Goal:** Verify logout clears session and back-button cannot bypass

1. Login as any user
2. Click profile menu (top-right avatar)
3. Click "Logout"
   - ✅ Logout toast
   - ✅ Redirect to login
4. Try clicking browser back-button
   - ✅ NOT returned to dashboard
   - ✅ Stays on or redirects to login
5. Try accessing protected URL directly
   - ✅ Redirected to login

### Scenario 5: API Integration & Loading States
**Goal:** Verify API calls work with proper loading & error handling

**Test Load Shop Listing:**
1. Login as farmer@agroseva.com
2. Redirect to shop-listing
3. Observe:
   - ✅ Loading state with spinner
   - ✅ Shops load from `/api/shops`
   - ✅ Grid displays shops
   - ✅ Buttons not disabled (ready for interaction)

**Test Shop Management (Shopkeeper):**
1. Login as rajesh@agroseva.com
2. Go to `/pages/my-shops.html`
3. Click "Add New Shop"
4. Fill form and click "Save"
   - ✅ Loading state ("Creating shop...")
   - ✅ POST to `/api/shops`
   - ✅ Success toast
   - ✅ Shop added to list
5. Click "Edit" on a shop
   - ✅ Modal populates with data
   - ✅ Update and save
   - ✅ Success toast, list refreshes

**Test Feedback Submission:**
1. Logout and visit `/pages/feedback.html` (public)
2. Enter all fields
3. Click "Submit"
   - ✅ Loading state
   - ✅ POST to `/api/feedbacks`
   - ✅ Success message
   - ✅ Form resets

### Scenario 6: Empty States & UI Polish
**Goal:** Verify empty states and animations

1. Login as shopkeeper with no shops → my-shops page shows empty state
2. View products of empty shop → empty state with "Add Product" button
3. View no feedbacks → empty state message
4. Scroll shop-listing → cards animate in with stagger effect
5. Hover over cards → smooth elevation animation
6. Profile menu → smooth dropdown animation
7. Toasts appear/disappear → smooth transitions

### Scenario 7: Form Validation
**Goal:** Verify frontend validation prevents bad data

**Registration form:**
- Leave email blank → "Please fill all required fields" or similar
- Enter invalid email → "Please enter a valid email"
- Phone not 10 digits → "Enter a valid 10-digit phone"
- Password < 6 chars → "Password must be at least 6 characters"
- Passwords don't match → "Passwords do not match"

**Feedback form:**
- Leave email blank → error toast
- Leave message blank → error toast
- Message < 10 chars → error toast
- Select all optional fields → form submits OK

**Reset password:**
- Enter mismatching passwords → "Passwords do not match"
- Password < 6 chars → "Password must be at least 6 characters"

### Scenario 8: API Error Handling
**Goal:** Verify proper error handling

**Simulate 401 (Unauthorized):**
1. Delete sessionStorage authToken manually (F12 → Application → sessionStorage → delete authToken)
2. Try any API call → ✅ "Session expired" toast, redirect to login

**Simulate 403 (Forbidden):**
1. Try to access non-existent resource
2. ✅ "Access denied" toast

**Simulate 500 (Server Error):**
1. Stop backend temporarily
2. Try API call
3. ✅ "Server error" or "Network error" toast

---

## 📋 MANUAL TESTING CHECKLIST

### Feature: Authentication
- [ ] Register as FARMER success
- [ ] Register as SHOPKEEPER success
- [ ] Duplicate email rejection
- [ ] Login with correct credentials
- [ ] Login with incorrect password → error
- [ ] Required fields validation
- [ ] Remember me checkbox works
- [ ] Logout clears session
- [ ] Back-button after logout blocked

### Feature: Forgot/Reset Password
- [ ] Forgot password page loads
- [ ] Email validation on forgot page
- [ ] Reset token generated in backend logs
- [ ] Reset password page loads with token=xxx
- [ ] Password validation (6+ chars, match confirm)
- [ ] Reset succeeds with valid token
- [ ] Reset fails with invalid/expired token
- [ ] Can login with new password after reset

### Feature: Role-Based Access
- [ ] FARMER redirects to shop-listing
- [ ] SHOPKEEPER redirects to shopkeeper-dashboard
- [ ] ADMIN redirects to admin-dashboard
- [ ] FARMER cannot access shopkeeper pages
- [ ] SHOPKEEPER cannot access admin pages
- [ ] ADMIN can access all pages
- [ ] Unauthorized redirects show toast

### Feature: API Integration
- [ ] GET /api/shops returns shops
- [ ] GET /api/products returns products
- [ ] GET /api/feedbacks returns feedbacks
- [ ] POST /api/shops creates shop
- [ ] POST /api/feedbacks creates feedback
- [ ] PUT /api/shops updates shop
- [ ] DELETE /api/shops deletes shop
- [ ] Error responses handled with toast

### Feature: User Experience
- [ ] Loading indicators show during API calls
- [ ] Buttons disabled during submission
- [ ] Toasts auto-dismiss after 3 seconds
- [ ] Empty states displayed when no data
- [ ] Animations smooth and not jarring
- [ ] Responsive on mobile (375px+)
- [ ] Responsive on tablet (768px+)
- [ ] Responsive on desktop (1024px+)
- [ ] Profile menu functional
- [ ] Navigation bar accessible

---

## 🔧 TROUBLESHOOTING

### Frontend cannot reach backend
- **Check:** Backend running on `http://localhost:8080`?
- **Fix:** Update `API_BASE_URL` in frontend JS files if backend on different port

### Database connection error
- **Check:** PostgreSQL running?
- **Fix:** `systemctl start postgresql` or start Docker container

### "Session expired" immediately after login
- **Check:** SessionStorage cleared? CORS issues?
- **Fix:** Check browser console (F12) for errors. Ensure CORS enabled in SecurityConfig.

### Back-button can access protected page
- **Check:** Bug in `protectBrowserBackForAuth()`?
- **Fix:** Ensure auth-utils.js loads before page script

### Reset password link not sent
- **Check:** Email service not configured (tokens in logs only)
- **Fix:** In production, implement email service (SendGrid, AWS SES)

### "Cannot POST /auth/forgot-password"
- **Check:** SecurityConfig allows public access?
- **Fix:** Verify `.permitAll()` for forgot/reset endpoints

---

## 📞 SUPPORT CONTACTS

For issues during testing, check:
1. **Browser Console (F12)** - JavaScript errors
2. **Backend Logs** - API errors, auth issues
3. **Network Tab (F12)** - HTTP status codes, response payloads
4. **Database** - Verify schema and sample data

---

## ✅ FINAL CHECKLIST BEFORE SUBMISSION

- [ ] Database schema created and populated
- [ ] Backend compiles without errors (`mvn clean install`)
- [ ] Backend runs without exceptions (`mvn spring-boot:run`)
- [ ] Frontend loads in browser without JS errors
- [ ] All authentication flows work (register, login, forgot, reset, logout)
- [ ] Role-based access control verified
- [ ] API integration tested (shops, products, feedbacks)
- [ ] Loading states and error handling working
- [ ] UI animations preserved and smooth
- [ ] Mobile responsive design verified
- [ ] All 8 scenarios above tested and passing

---

**Status:** ✅ **READY FOR DEPLOYMENT & VIVA**

Generated: February 8, 2026
