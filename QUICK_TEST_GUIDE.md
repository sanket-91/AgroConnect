# Registration Fix - Quick Start Testing Guide

## What Was Fixed? ✓

| Issue | Status |
|-------|--------|
| API endpoint URL mismatch (`/auth` → `/api/auth`) | ✓ FIXED |
| Database switched from H2 to PostgreSQL | ✓ FIXED |
| Database schema converted to PostgreSQL syntax | ✓ FIXED |
| Added comprehensive logging and error handling | ✓ FIXED |
| Created proper UserRole enum file | ✓ FIXED |
| Enhanced frontend error handling with console logs | ✓ FIXED |

---

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Database
```bash
# Open PostgreSQL command line or pgAdmin
CREATE DATABASE agroseva_connect;
```

### Step 2: Start Backend Server
```bash
cd c:\Users\ASUS\Desktop\TryAgro\backend
mvn spring-boot:run
```

**Wait until you see:**
```
AgroSeva Connect started on port 8080
```

### Step 3: Open Frontend
```
Open browser: file:///c:/Users/ASUS/Desktop/TryAgro/frontend/index.html
```

---

## 🧪 Test Registration (2 minutes)

### New User Registration:
1. Click "Dashboard" in navbar → "Register here" link
2. Select "Farmer" or "Shopkeeper"
3. Fill form:
   - **Name**: John Doe
   - **Email**: john@example.com
   - **Password**: Test@12345
   - **Phone**: 9876543210
   - **District**: Select any
4. Click **Sign Up**
5. ✓ Expected: Auto-login and redirect to dashboard

### Verify in Database:
```sql
-- Check if user was saved
SELECT * FROM users WHERE email = 'john@example.com';
```

---

## 📋 Files Changed

### Frontend (1 file):
- `frontend/js/login.js` → API URL fixed + better error handling

### Backend (5 files):
- `backend/src/main/resources/application.properties` → PostgreSQL config
- `backend/src/main/resources/schema.sql` → PostgreSQL schema
- `backend/pom.xml` → PostgreSQL driver added
- `backend/src/main/java/com/agroseva/entity/UserRole.java` → Enum file created
- `backend/src/main/java/com/agroseva/controller/UserController.java` → Logging + validation

---

## 🔍 Debugging

### View Backend Logs:
```
Check the terminal running mvn spring-boot:run
Look for: "Registration attempt for email: ..."
```

### View Frontend Logs:
```
F12 → Console tab
Look for: "Registering user with data: ..."
```

### Check Database:
```sql
-- View all users
SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC;

-- View error if registration failed
SELECT * FROM users WHERE email = 'testuser@example.com';
```

---

## ✅ Success Checklist

- [ ] PostgreSQL database created
- [ ] Backend compiles without errors
- [ ] Backend server starts on port 8080
- [ ] Frontend loads correctly
- [ ] Can register new user
- [ ] New user appears in database
- [ ] Can login with new credentials
- [ ] Dashboard shows correct role

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| "Connection refused" | PostgreSQL not running or credentials wrong |
| "Table users doesn't exist" | Restart backend (schema.sql will run) |
| "Email already registered" | Use different email for testing |
| "Failed to register" | Check browser F12 Console for error details |
| "Endpoint not found" | Verify API_BASE_URL = `http://localhost:8080/api/auth` |

---

**Build Status**: ✓ SUCCESS
**Last Updated**: 2026-02-06
