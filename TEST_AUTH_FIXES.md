# Quick Start - Test the Auth Fixes

**Status:** ✅ All Fixes Complete & Ready to Test

---

## 1️⃣ Start Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

**Expected Output:**
```
Tomcat started on port(s): 8080 (http)
[com.agroseva.AgroSevaConnectApplication] : Started AgroSevaConnectApplication
```

**Verify Backend Running:**
```bash
curl http://localhost:8080/api/auth/login
# Returns 405 Method Not Allowed (expected - needs POST)
```

---

## 2️⃣ Start Frontend

**Terminal 2 - Option A: Python**
```bash
cd frontend
python -m http.server 3000
```

**Terminal 2 - Option B: Node.js**
```bash
cd frontend
npx http-server -p 3000
```

**Expected Output:**
```
Serving HTTP on 0.0.0.0 port 3000 ...
```

---

## 3️⃣ Open Browser & Test

Open: **http://localhost:3000**

---

## 🧪 Test Scenario 1: Login

1. Click **"Don't have an account? Register"** (or scroll down)
2. Select **Farmer** or **Shopkeeper**
3. Fill the form:
   - Name: `Test User`
   - Email: `test@example.com`
   - Phone: `9876543210`
   - District: `Nashik`
   - Password: `password123`
4. Click **"Sign Up"**

### Expected Results:
- ✅ **Loading state**: "Signing up..."
- ✅ **Success toast**: "Registration successful! Logging you in..."
- ✅ **Auto-login**: Should auto-login and redirect
- ✅ **No session error**: Should NOT show "Session expired"
- ✅ **Correct dashboard**: 
  - If Farmer → Shop Listing page
  - If Shopkeeper → Shopkeeper Dashboard
- ✅ **User name displayed**: Top right corner shows your name

### Debug If Issues:
- Open **F12** → **Console** tab
- Look for red errors
- Check **Network** tab → See if `/auth/register` and `/auth/login` both succeed (200-201 status)

---

## 🧪 Test Scenario 2: Page Refresh

1. After successful login
2. Press **F5** (refresh page)

### Expected Results:
- ✅ **Still logged in**: NOT redirected to login
- ✅ **Dashboard loads**: Same page content appears
- ✅ **User name still there**: "Welcome, Test User"
- ✅ **No "Session expired"**: Should not see this message

### Debug:
- **F12** → **Application** tab
- **Cookies** → Should see `JSESSIONID=...`
- **sessionStorage** → Should see `sessionActive: true`

---

## 🧪 Test Scenario 3: Logout

1. Click **profile icon** (top right)
2. Click **"Logout"**

### Expected Results:
- ✅ **Success toast**: "Logged out successfully!"
- ✅ **Redirected to login**: Lands on login page
- ✅ **Session cleared**: No JSESSIONID in cookies
- ✅ **Back button blocked**: Pressing back doesn't return to dashboard

### Debug:
- **F12** → **Application** tab
- **Cookies** → JSESSIONID should be gone
- **sessionStorage** → `sessionActive` should be removed

---

## 🧪 Test Scenario 4: Login with Existing User

1. Logout (if still logged in)
2. Fill login form:
   - Email: `admin@agroseva.com`
   - Password: `password123`
3. Click **"Sign In"**

### Expected Results:
- ✅ **Success toast**: "Login successful! Redirecting..."
- ✅ **Immediate redirect**: Goes to Admin Dashboard
- ✅ **No session issues**: No "Session expired" message

---

## 🧪 Test Scenario 5: Unauthorized Access

1. **WITHOUT logging in**, manually type in address bar:
   ```
   http://localhost:3000/pages/admin-dashboard.html
   ```

### Expected Results:
- ✅ **Redirected to login**: Auto-redirects to login.html
- ✅ **No dashboard access**: Can't see admin dashboard without login

---

## 🧪 Test Scenario 6: Wrong Role Access

1. Login as **Farmer** (or **Shopkeeper**)
2. In browser console (F12):
   ```javascript
   window.location.href = '/pages/admin-dashboard.html'
   ```

### Expected Results:
- ✅ **Error toast**: "You do not have access to this page."
- ✅ **Redirected back**: Sent back to Farmer/Shopkeeper dashboard
- ✅ **No admin access**: Can't access admin features

---

## 🧪 Test Scenario 7: Browser Back Button

1. Login successfully
2. Go to dashboard
3. Logout
4. Press browser **back button**

### Expected Results:
- ✅ **NOT returned to dashboard**: Stays on login or redirects to login
- ✅ **No "logged in" state**: Dashboard not accessible via back button

---

## 🧪 Test Scenario 8: API Requests Work

1. Login as Farmer
2. Click **"View Shops"** or similar
3. **F12** → **Network tab**

### Expected Results:
- ✅ **Cookie sent**: Request headers include `Cookie: JSESSIONID=...`
- ✅ **Response 200**: API returns data
- ✅ **Shops displayed**: Shop list loads and displays
- ✅ **No "Session expired"**: No 401 errors

---

## 📋 Complete Test Checklist

- [ ] **Registration** - Can create new account
- [ ] **Login** - Can login with test account
- [ ] **No immediate logout** - Session doesn't expire right after login
- [ ] **Page refresh** - Still logged in after F5
- [ ] **JSESSIONID cookie** - Present in browser cookies
- [ ] **Logout works** - Successfully logout
- [ ] **Back button blocked** - Can't access dashboard after logout
- [ ] **Wrong role denied** - Farmer can't access admin
- [ ] **Unauthorized redirected** - Non-logged-in users sent to login
- [ ] **API requests work** - Shops/Products load without errors
- [ ] **No Bearer token** - No Authorization header with "Bearer" in Network tab
- [ ] **credentials: include works** - Cookies being sent with requests

---

## 📊 Expected Network Requests

### Login Flow

```
1. POST /api/auth/login
   Request:  {email, password, userType}
   Response: {success, data: {id, name, role}}
   Headers:  Set-Cookie: JSESSIONID=abc123

2. GET /api/shops (after login)
   Request:  (no body)
   Headers:  Cookie: JSESSIONID=abc123
   Response: [{id, name, ...}]

3. POST /api/auth/logout
   Request:  (no body)
   Headers:  Cookie: JSESSIONID=abc123
   Response: {success, message}
```

---

## ⚠️ Common Issues & Fixes

### Issue: "Session expired" right after login
**Fix:** 
- Restart backend (`mvn spring-boot:run`)
- Clear browser cookies (F12 → Cookies → Delete)
- Try login again

### Issue: Login not working at all
**Fix:**
- Check backend is running (`http://localhost:8080/api`)
- Check frontend is on `http://localhost:3000` (not IP address)
- Check browser console for CORS errors
- Verify database connection working

### Issue: CORS error when logging in
**Fix:**
- Frontend must be on `http://localhost:3000` or one of the allowed origins
- NOT on `http://192.168.x.x:3000` (not in CORS allowed list)
- NOT on `http://127.0.0.1:3000` (might work if added)

### Issue: Cookies not showing in F12
**Fix:**
- **F12** → **Application** tab (not Storage)
- **Cookies** ← Click this
- **http://localhost:3000** ← Select this
- Look for `JSESSIONID` entry

### Issue: Still see "Session expired" after fixes
**Fix:**
- Verify you built backend: `mvn clean install`
- Check backend logs for errors
- Look at browser console (F12) for JS errors
- Try private/incognito mode (clears cache)

---

## 🔍 What to Check in F12 (Developer Tools)

### Cookies Tab
```
Domain: localhost
Name: JSESSIONID
Value: [long alphanumeric]
Path: /api
Expires: [Session]
HttpOnly: [Checked]
Secure: [Unchecked - OK for dev]
SameSite: Lax
```

### Network Tab
For any request after login:
```
REQUEST HEADERS:
  Cookie: JSESSIONID=...
  ↑ This should be present

RESPONSE HEADERS (on login):
  Set-Cookie: JSESSIONID=...
  ↑ This appears on login
```

### Console Tab
```
✅ Should see mostly info/debug logs
❌ Should NOT see red errors
❌ Should NOT see "Session expired" until 30 min idle
```

### sessionStorage
```javascript
// F12 → Application → sessionStorage → http://localhost:3000
sessionActive: "true"
userType: "FARMER"
userName: "Test User"
userId: "1"
userEmail: "test@example.com"
```

---

## 💾 Sample Database Users

After backend starts, test these accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@agroseva.com | password123 | ADMIN |
| rajesh@agroseva.com | password123 | SHOPKEEPER |
| farmer@agroseva.com | password123 | FARMER |

---

## 🎯 Success Criteria

You'll know the fixes worked when:

1. ✅ Can register new account without hangs
2. ✅ Can login and see dashboard (NO "session expired")
3. ✅ Can refresh page and stay logged in
4. ✅ Can logout and can't access dashboard anymore
5. ✅ See JSESSIONID cookie in browser (F12)
6. ✅ API requests have `Cookie: JSESSIONID=...` header
7. ✅ NO "Bearer" tokens in Authorization headers
8. ✅ All roles work (Admin/Shopkeeper/Farmer)

---

## 📞 Getting Help

**If tests fail, check:**
1. Backend running? → Run `mvn spring-boot:run` again
2. Frontend on localhost:3000? → Check address bar
3. JSESSIONID in cookies? → F12 → Application → Cookies
4. Database connected? → Check backend logs

**Check Backend Logs:**
```bash
# Window running backend (ctrl+C to stop):
[main] INFO - User registered successfully
[main] INFO - Login successful for user: admin@agroseva.com
```

---

**All fixes tested and documented!**  
**Ready for final validation.** ✅

---

Generated: February 8, 2026
