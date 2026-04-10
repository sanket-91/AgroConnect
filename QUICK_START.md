# 🚀 AGROSEVA CONNECT - QUICK START GUIDE

## ⚡ 30-SECOND SETUP

### Terminal 1: Start Backend
```bash
cd backend
java -jar target/agroseva-connect-1.0.0.jar
```

### Terminal 2: Start Frontend  
```bash
cd frontend
python -m http.server 3000
```

### Browser
```
Open: http://localhost:3000/pages/login.html
```

---

## 📝 TEST ACCOUNTS

After registering, use these to test:

### Create Test Farmer Account
- **Name**: Demo Farmer
- **Email**: farmer@test.com
- **Password**: Test1234
- **Phone**: 9876543210
- **District**: Pune
- **Role**: Farmer ✓

### Try Shopkeeper Role
- **Name**: Demo Shopkeeper
- **Email**: shop@test.com
- **Password**: Test5678
- **Phone**: 9876543211
- **District**: Nashik
- **Role**: Shopkeeper ✓

---

## ✅ FEATURE CHECKLIST

### Registration
- [ ] Click "Register" on login page
- [ ] Select Farmer role
- [ ] Fill all fields
- [ ] Click "Sign Up"
- [ ] Should auto-login and redirect

### Login
- [ ] Go to login page
- [ ] Enter farmer@test.com / Test1234
- [ ] Should redirect to area-selection
- [ ] Profile menu shows initials

### Logout
- [ ] Click profile button (top-right)
- [ ] Click "Logout"
- [ ] Should see animation
- [ ] Toast says "Logged out successfully"
- [ ] Redirects to login page

### Access Control
- [ ] Farmer cannot access shopkeeper-dashboard.html
- [ ] Shopkeeper cannot access area-selection.html
- [ ] Without login, cannot access any dashboard

---

## 🎯 KEY FEATURES

✅ **Registration** - Two-role system with validation
✅ **Authentication** - Secure login with token storage
✅ **Role-Based Access** - Farmer, Shopkeeper, Admin levels
✅ **Logout** - Modern UI with animations
✅ **Error Handling** - Toast notifications for all scenarios
✅ **Mobile Responsive** - Works on all devices

---

## 📂 PROJECT STRUCTURE

```
AgroSeva/
├── backend/               Backend (Java/Spring)
│   ├── src/
│   │   └── main/java/com/agroseva/
│   │       ├── controller/
│   │       ├── entity/
│   │       └── config/
│   └── pom.xml
│
├── frontend/              Frontend (HTML/CSS/JS)
│   ├── pages/            (8 dashboard pages)
│   ├── js/               (12 JS files)
│   ├── css/              (main styles)
│   └── index.html
│
├── TESTING_GUIDE.md       How to test features
├── FEATURE_IMPLEMENTATION_COMPLETE.md  Detailed docs
└── TESTING_GUIDE.md       Manual testing steps
```

---

## 🔍 WHAT'S NEW (Session 3)

### Added Files
- ✅ `auth-utils.js` - Auth utilities
- ✅ `toast.js` - Notifications
- ✅ `profile-menu.js` - Profile dropdown
- ✅ `ui-utils.js` - UI helpers

### Modified Files
- ✅ `login.js` - Loading states, callbacks
- ✅ `styles.css` - 300+ lines for UI
- ✅ All dashboard JS files - Auth guards
- ✅ All HTML pages - Script references
- ✅ `UserController.java` - Logout endpoint
- ✅ `SecurityConfig.java` - CORS setup

---

## 🐛 TROUBLESHOOTING

### Backend won't start
```
✓ Check: java -version
✓ Fix: port 8080 in use → kill process
✓ Fix: Database not running → start PostgreSQL
```

### Frontend won't load
```
✓ Check: python or node installed
✓ Fix: port 3000 in use → use different port
✓ Fix: clear browser cache (Ctrl+Shift+Del)
```

### Login fails
```
✓ Check: backend running on 8080
✓ Check: email/password correct
✓ Fix: clear localStorage (DevTools)
✓ Fix: reload page
```

### Logout doesn't work
```
✓ Check: profile-menu.js loaded
✓ Check: auth-utils.js loaded
✓ Fix: clear browser cache
✓ Fix: check console for errors
```

---

## 💡 BROWSER DEVTOOLS TRICKS

### Check if logged in
```javascript
// In Console tab:
localStorage.getItem('authToken')
localStorage.getItem('userType')
getUserInfo()
```

### Clear session
```javascript
localStorage.clear()
sessionStorage.clear()
location.reload()
```

### Check API responses
1. Open DevTools (F12)
2. Go to Network tab
3. Perform login/register
4. Look for requests to /api/auth/*
5. Click to see response

### Debug UI Issues
1. Open DevTools (F12)
2. Go to Elements tab
3. Inspect profile menu
4. Check CSS classes
5. Check animations

---

## 📊 TESTING LEVELS

### Level 1: Basic Testing (5 min)
- [ ] Register as farmer
- [ ] Login with farmer account
- [ ] Logout
- [ ] Verify redirect to login

### Level 2: Security Testing (10 min)
- [ ] Try wrong password
- [ ] Try non-existent email
- [ ] Try accessing shopkeeper page as farmer
- [ ] Try accessing dashboard without login

### Level 3: Complete Testing (30 min)
- Follow TESTING_GUIDE.md steps
- Test all error scenarios
- Test on mobile
- Test animations

---

## 🎓 LEARNING POINTS

### Architecture
- Frontend + Backend separation
- RESTful API design
- Database integration
- Authentication flows

### Security
- Password hashing (BCrypt)
- Role-based access control
- Session management
- CORS configuration

### UI/UX
- Smooth animations
- Error handling
- Toast notifications
- Responsive design
- Empty states

### Best Practices
- Code organization
- Error handling
- User feedback
- Documentation

---

## 📞 QUICK REFERENCE

| Task | Command |
|------|---------|
| Start backend | `java -jar target/agroseva-connect-1.0.0.jar` |
| Start frontend | `python -m http.server 3000` |
| Kill process | `lsof -ti:8080 \| xargs kill` (Mac/Linux) |
| Clear cookies | `Ctrl+Shift+Del` in browser |
| Open DevTools | `F12` in browser |
| Check error | Browser DevTools Console tab |

---

## 📖 DOCUMENTATION MAP

1. **Quick Start** ← You are here
2. **TESTING_GUIDE.md** - Step-by-step testing
3. **FEATURE_IMPLEMENTATION_COMPLETE.md** - Full details
4. **README.md** - Project overview

---

## ✨ SUCCESS INDICATORS

You'll know it's working when:
- ✅ Registration form accepts input
- ✅ After signup, redirected to dashboard
- ✅ Profile menu shows user name
- ✅ Logout button works with animation
- ✅ Cannot access pages without login
- ✅ Different pages for different roles

---

## 🎉 YOU'RE ALL SET!

**Start the servers, open your browser, and start testing!**

For detailed testing steps, see **TESTING_GUIDE.md**
For full documentation, see **FEATURE_IMPLEMENTATION_COMPLETE.md**

Good luck! 🚀
