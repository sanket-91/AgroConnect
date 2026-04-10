# Authentication Implementation - Quick Visual Guide

## Your Site Access Flow (Visual)

```
┌─────────────────────────────────────────────────────────────────┐
│                    🌐 LANDING PAGE                              │
│                   (PUBLIC - No Login)                           │
│  Can Browse → Shops → Location → See Products                  │
└────────────────────┬──────────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
    ┌────────┐             ┌──────────────┐
    │ LOGIN  │             │ REGISTRATION │
    │ FORM   │             │ FORM         │
    └────┬───┘             └────┬─────────┘
         │                      │
         └──────────┬───────────┘
                    │
        ✅ Credentials Verified
        ✅ Token Generated
        ✅ Auto-Login
                    │
         ┌──────────┴──────────┐
         │                     │
    IF FARMER              IF SHOPKEEPER
         │                     │
         ▼                     ▼
    ┌─────────────────┐  ┌──────────────────┐
    │ FARMER PAGES    │  │ SHOPKEEPER PAGES │
    │ ✅ Dashboard    │  │ ✅ Dashboard     │
    │ ✅ Feedback     │  │ ✅ My Shops      │
    │ ✅ Browse Shops │  │ ✅ Products      │
    │ ❌ Manage Shop  │  │ ❌ Feedback      │
    └─────────────────┘  └──────────────────┘
```

---

## How Auth Check Works

### When User Clicks a Button:

```
Button Click (e.g., "Contact Shop")
        ↓
requireLogin() is called
        ↓
    ┌───────────────────┐
    │ Token in Storage? │
    └────────┬──────────┘
             │
    ┌────────┴─────────┐
    │                  │
   YES                NO
    │                  │
    ▼                  ▼
✅ Continue      ❌ Show Message:
  with action    "Please login"
                      ↓
                 Redirect to
                  login.html
```

---

## When User Visits a Protected Page:

```
User Navigates to /pages/admin-dashboard.html
        ↓
Page Loads → DOMContentLoaded fires
        ↓
checkPageAuth('FARMER') is called FIRST
        ↓
    ┌──────────────────────┐
    │ Has Valid Token? &    │
    │ Is Role = 'FARMER'?  │
    └────────┬─────────────┘
             │
    ┌────────┴──────────┐
    │                   │
   YES                 NO
    │                   │
    ▼                   ▼
✅ Continue      ❌ Show Message
  Loading        & Redirect to
  Dashboard      login.html
```

---

## localStorage Token Storage

```
┌──────────────────────────────────────┐
│      Browser localStorage             │
├──────────────────────────────────────┤
│ authToken   → JWT Token (for APIs)   │
│ userId      → User ID (12345)        │
│ userType    → 'FARMER' or 'SHOP..'  │
│ userEmail   → user@example.com       │
│ userName    → "Raj Kumar"            │
└──────────────────────────────────────┘
         ↓
    Used by all functions:
    • checkAuth()
    • isLoggedIn()
    • hasRole()
    • requireLogin()
    • getAuthInfo()
```

---

## Complete User Journey - Farmer Example

```
1️⃣ VISIT (No Account)
   https://site.com → Landing Page (Public ✅)
   
2️⃣ BROWSE
   → Click "Browse Shops" → Shop Listing (Public ✅)
   → Select Area → See Shops (Public ✅)

3️⃣ REGISTER
   → Click "Register" → Login Page
   → Fill Form as "FARMER"
   → Submit → Backend creates user
   → Auto-login (Token generated)
   → Redirect to area-selection.html

4️⃣ ACTION WITHOUT LOGIN ⚠️
   [If user was NOT logged in]
   → Click "Contact Shop"
   → Popup: "Please login to contact shops"
   → Auto-redirect to login.html
   → Login → Try again

5️⃣ AFTER LOGIN ✅
   → All buttons work (Contact, Cart, etc.)
   → Can access: Feedback page, Browse shops
   → Cannot access: Products, My Shops (Shopkeeper only)

6️⃣ LOGOUT
   → Click "Logout" button
   → Clears all tokens
   → Redirects to index.html
   → Now must login again for actions
```

---

## Complete User Journey - Shopkeeper Example

```
1️⃣ VISIT (New Shopkeeper)
   https://site.com → Landing Page

2️⃣ REGISTER AS SHOPKEEPER
   → Click "Register"
   → Select "SHOPKEEPER" role
   → Fill details
   → Submit

3️⃣ AUTO-LOGIN
   → Token generated
   → Auto-redirect to shopkeeper-dashboard.html

4️⃣ DASHBOARD
   → See stats (Shops, Products, Revenue, etc.)
   → Can access:
      ✅ My Shops page
      ✅ Products page
      ✅ Shop Management
   → Cannot access:
      ❌ Feedback page
      ❌ Farmer dashboard

5️⃣ MANAGE SHOP
   → Click "Add Shop" → Form opens
   → Fill shop details → Submit
   → Shop added to inventory

6️⃣ MANAGE PRODUCTS
   → Click "Products" → Product page
   → Add/Edit products
   → View inventory

7️⃣ LOGOUT
   → Clears session
   → Back to public pages
```

---

## Important Functions to Know

### 1. `checkAuth()` - Get Auth Status
```javascript
const auth = checkAuth();
console.log(auth.isLoggedIn);  // true/false
console.log(auth.userType);    // 'FARMER' or 'SHOPKEEPER'
console.log(auth.userId);      // 123
console.log(auth.userEmail);   // email@example.com
```

### 2. `isLoggedIn()` - Simple Check
```javascript
if (isLoggedIn()) {
  // User has valid token
} else {
  // No valid token
}
```

### 3. `requireLogin(action)` - For Buttons
```javascript
function myButton() {
  if (!requireLogin('do this action')) {
    return; // Not logged in, stop
  }
  // Safe to continue
}
```

### 4. `hasRole(role)` - Check User Role
```javascript
if (hasRole('FARMER')) {
  // User is farmer
} else if (hasRole('SHOPKEEPER')) {
  // User is shopkeeper
}
```

### 5. `checkPageAuth(role)` - For Page Load
```javascript
document.addEventListener('DOMContentLoaded', () => {
  if (!checkPageAuth('FARMER')) {
    return; // Not farmer, redirect
  }
  // Safe to load farmer page
});
```

---

## API Integration - How Tokens are Sent

```javascript
// Every API call includes the token:

fetch('http://localhost:8080/api/shops', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGc...'  // ← Token here
  }
})
```

---

## Error Messages Users See

| Action | Not Logged In | Wrong Role |
|--------|---|---|
| Contact Shop | "Please login to contact shops" | - |
| Submit Feedback | "Please login to submit feedback" | - |
| Access Dashboard | "Please login to access this page" | "This page is only for..." |
| Add to Cart | "Please login to add products to cart" | - |
| Manage Shop | "Please login to manage shops" | "This page is only for Shopkeepers" |

---

## File Changes Summary

| File | Changes |
|------|---------|
| main.js | ✅ Added 8 auth functions |
| login.js | ✅ Auto-redirect after login |
| admin-dashboard.js | ✅ Page auth check |
| shopkeeper-dashboard.js | ✅ Page auth check |
| feedback.js | ✅ Page + form auth |
| products.js | ✅ Page + action auth |
| shop-management.js | ✅ Page auth check |
| shop-listing.js | ✅ Button action auth |

---

## Testing Checklist

- [ ] Test 1: Access landing page without login
- [ ] Test 2: Access shop listing without login
- [ ] Test 3: Try contact button without login → redirected
- [ ] Test 4: Register as farmer → auto-redirect to dashboard
- [ ] Test 5: Register as shopkeeper → auto-redirect to dashboard
- [ ] Test 6: Login as farmer → can access farmer pages
- [ ] Test 7: Login as farmer → cannot access shopkeeper pages
- [ ] Test 8: Try accessing dashboard URL directly without login → redirected
- [ ] Test 9: Logout → tokens cleared → login required for actions
- [ ] Test 10: Submit feedback without logout → works (session still valid)

---

## Quick Command Reference

```javascript
// Check if logged in
isLoggedIn()

// Check if specific role
hasRole('FARMER') || hasRole('SHOPKEEPER')

// Get all auth info
const auth = checkAuth();

// For button/action protection
if (!requireLogin('action name')) return;

// For page protection
if (!checkPageAuth('FARMER')) return;

// Logout
clearAuthSession();
navigateToPage('index.html');
```

---

## Summary

Your site now has:

✅ **Public Access**: Anyone can browse
✅ **Smart Login**: Only required when doing actions
✅ **Auto-Redirect**: Login → Dashboard
✅ **Role Protection**: Farmers see farmer pages, shopkeepers see shopkeeper pages
✅ **Session Management**: Tokens stored in browser
✅ **Error Handling**: Clear messages when auth fails

Everything is ready to work with your Spring Boot backend! Just ensure your backend returns JWT tokens on successful login/registration. 🚀
