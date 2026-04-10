# AgroSeva Connect - User Access Flow Guide

## Current Status & Recommendations

### Current Implementation
Your site currently allows:
- ✅ **Anonymous browsing**: Users can view the landing page without login
- ✅ **Login/Registration**: Users can create accounts as Farmers or Shopkeepers
- ✅ **Role-based access**: Different dashboards for Farmers and Shopkeepers
- ✅ **Protected routes**: Some features require authentication

---

## Recommended User Access Flow

### 🏠 **Landing Page (index.html)**
- **Access**: `ANYONE` (Public - No Login Required)
- **Features Available**:
  - View site information
  - See featured products
  - Login/Register options
  - Explore without account

### 🛍️ **Shop Listing Page** 
- **Access**: `ANYONE` (Public - No Login Required)
- **Features Available**:
  - Browse shops by location
  - View shop details
  - See product listings
  - Apply area filters
- **Requirement**: Select area/district (stored in localStorage)

### 📱 **User Authentication Pages**
- **Login/Registration**: `ANYONE` (Public)
  - New users → Create account as Farmer or Shopkeeper
  - Existing users → Sign in
  - **Auto-redirect**: After successful login → Dashboard

### 📊 **Farmer Dashboard** 
- **Access**: `FARMERS ONLY` (Login Required)
- **Features**:
  - View personal information
  - Manage feedback
  - View available shops in their area
  - Update profile

### 🏪 **Shopkeeper Dashboard**
- **Access**: `SHOPKEEPERS ONLY` (Login Required)
- **Features**:
  - Manage their shops
  - Add/edit products
  - View customer feedback
  - Manage inventory

### 💬 **Feedback Page**
- **Access**: `FARMERS ONLY` (Login Required)
- **Features**:
  - Submit feedback on shops
  - View feedback history
  - Rate shops

### 📦 **Products Page**
- **Access**: `SHOPKEEPERS ONLY` (Login Required)
- **Features**:
  - Add/edit products
  - Manage product listings
  - View product analytics

---

## Login Flow Implementation

### For New Users (Sign Up)
```
Landing Page → "Register" link → Registration Form
    ↓
Select User Type (Farmer/Shopkeeper)
    ↓
Fill Details (Name, Email, Password, Phone, District)
    ↓
Submit & Create Account
    ↓
Auto-Login & Redirect to Dashboard ✅
```

### For Existing Users (Login)
```
Landing Page → "Login" link → Login Form
    ↓
Enter Email & Password
    ↓
Select User Type (Farmer/Shopkeeper)
    ↓
Submit Credentials
    ↓
If Valid → Store Auth Token → Redirect to Dashboard ✅
If Invalid → Show Error Message → Stay on Login Page
```

### Auto-Redirect Logic
After successful registration OR login:
- **Farmers** → `/pages/admin-dashboard.html`
- **Shopkeepers** → `/pages/shopkeeper-dashboard.html`

---

## Access Control Implementation

### Protected Routes (Require Login)
These pages should check for auth token before loading:
- ✅ `/pages/admin-dashboard.html` (Farmer only)
- ✅ `/pages/shopkeeper-dashboard.html` (Shopkeeper only)
- ✅ `/pages/feedback.html` (Farmer only)
- ✅ `/pages/products.html` (Shopkeeper only)
- ✅ `/pages/my-shops.html` (Shopkeeper only)

### Public Routes (No Login Required)
- ✅ `/index.html` (Landing page)
- ✅ `/pages/login.html` (Login/Register)
- ✅ `/pages/shop-listing.html` (Browse shops)
- ✅ `/pages/area-selection.html` (Select location)

---

## Implementation Checklist

### 1. **Add Auth Guard Function** (in main.js)
```javascript
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const userType = localStorage.getItem('userType');
    return { token, userType };
}

function redirectIfNotLoggedIn(requiredUserType = null) {
    const { token, userType } = checkAuth();
    
    if (!token) {
        showToast('Please login to continue', 'error');
        navigateToPage('pages/login.html');
        return false;
    }
    
    if (requiredUserType && userType !== requiredUserType) {
        showToast('You don\'t have access to this page', 'error');
        navigateToPage('index.html');
        return false;
    }
    
    return true;
}
```

### 2. **Add Route Protection in Dashboard Files**
In each dashboard JS file (admin-dashboard.js, shopkeeper-dashboard.js, etc.):
```javascript
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (!redirectIfNotLoggedIn('FARMER')) return; // For farmer dashboard
    
    // Load user data if auth is valid
    loadUserData();
});
```

### 3. **Add Auto-Redirect After Login** (in login.js)
```javascript
// After successful login
if (response.success && response.data.token) {
    const userType = localStorage.getItem('userType');
    
    if (userType === 'FARMER') {
        navigateToPage('admin-dashboard.html');
    } else if (userType === 'SHOPKEEPER') {
        navigateToPage('shopkeeper-dashboard.html');
    }
}
```

### 4. **Add Logout Button**
In navbars/headers, add:
```html
<button onclick="logoutUser()">Logout</button>
```

---

## Current Implementation Status

| Feature | Status | Notes |
|---------|--------|-------|
| Landing Page Public Access | ✅ Done | index.html - no auth needed |
| Shop Listing Access | ✅ Done | Public browsing without login |
| Login/Register Page | ✅ Done | Both modes available |
| Auth API Integration | ✅ Done | Backend handles registration/login |
| Auto-Redirect After Login | ⚠️ Partial | Needs completion in login.js |
| Protected Routes | ⚠️ Partial | Dashboards need auth guards |
| Role-Based Access | ⚠️ Partial | Needs verification on all pages |
| Logout Functionality | ✅ Done | logoutUser() function exists |

---

## Summary

**Your Site Flow Should Be:**

1. **🌐 Visitors arrive** → Land on public landing page (no login required)
2. **🔍 Browse shops** → View shops by area (no login required)  
3. **📝 Choose action**:
   - **New user** → Sign up → Auto-login → Dashboard
   - **Existing user** → Login → Auto-redirect → Dashboard
4. **🔐 After login** → Access protected features based on role
5. **🚪 Logout** → Return to landing page, auth cleared

This is a **modern, user-friendly approach** where:
- ✅ Users aren't forced to login to explore
- ✅ New users auto-login after registration
- ✅ Role-based access is enforced
- ✅ Session is managed via JWT tokens
