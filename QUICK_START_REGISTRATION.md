# 🚀 Quick Start Guide - Registration & Shop Management

## System Status
✅ Backend (Java 24) - Running on port 8080
✅ Frontend - Ready on port 5500
✅ Database - Ready for connections

---

## Step 1: Register as Shopkeeper

1. Open browser: `http://localhost:5500/frontend/pages/login.html`
2. Select **"Shopkeeper"** role (green button)
3. Click **"Register here"** link
4. Fill registration form:
   - **Full Name**: Your Shop Owner Name
   - **Email**: your.email@example.com
   - **Password**: atleast 6 characters
   - **Phone**: 10 digit number
   - **District**: Select from dropdown
5. Click **"Sign Up"** button

✅ Success message → "Registration successful! Please login."

---

## Step 2: Login with Registered Account

1. Click **"Already have an account? Login"**
2. Form switches back to login mode
3. Enter your registered email & password
4. Click **"Sign In"**

✅ Redirects to Shopkeeper Dashboard

---

## Step 3: Add Your First Shop

### Method 1: From Dashboard
1. Go to Shopkeeper Dashboard
2. Look for **"Add Your First Shop"** button
3. Click it

### Method 2: From My Shops Page
1. Click **"My Shops"** in navigation
2. Click **"Add New Shop"** button (top right)

---

## Step 4: Fill Shop Details

In the modal form, enter:
- **Shop Name**: Your Shop Name (Required)
- **Location**: Shop Location/Address (Required)
- **Phone**: Shop Contact Number (Required)
- **Description**: About your shop (Optional)

Click **"Add Shop"** → ✅ Shop added successfully!

---

## Step 5: Manage Your Shops

### View All Shops
- Navigate to "My Shops" page
- All shops displayed in card grid format

### Edit Shop
- Click **Edit** (pencil icon) on any shop card
- Modify details and save

### Delete Shop
- Click **Delete** (trash icon) on any shop card
- Confirm deletion when prompted

---

## 📱 User Roles

### Farmer
- After login → Goes to Area Selection page
- Can browse products by area
- View prices from different shops
- Submit feedback

### Shopkeeper
- After login → Goes to Dashboard
- Can view statistics (shops, products)
- Can add/manage multiple shops
- Add products to shops

### Admin
- After login → Goes to Admin Dashboard
- Manage all users, shops, products

---

## 🔧 Testing Accounts

### Create Test Shopkeeper Account
```
Name: Demo Shopkeeper
Email: demo@shop.com
Password: demo123
Phone: 9876543210
District: Pune
```

### Create Test Farmer Account
```
Name: Demo Farmer
Email: demo@farmer.com
Password: demo123
Phone: 9876543210
District: Nagpur
```

---

## 🐛 Troubleshooting

### Problem: Login page not loading
**Solution**: Check if Live Server is running
- Right-click `frontend` folder → "Open with Live Server"

### Problem: "User not found" on login
**Solution**: Make sure you registered first
- Go to login page and click "Register here"

### Problem: Backend connection error
**Solution**: Check backend is running
```powershell
# In another terminal:
cd C:\Users\ASUS\Desktop\TryAgro\backend
mvn spring-boot:run
```

### Problem: Can't add shop
**Solution**: 
1. Check all required fields are filled
2. Make sure you're logged in as shopkeeper
3. Check browser console for errors (F12)

---

## 📊 API Endpoints

```
Registration:
POST http://localhost:8080/auth/register
Body: {
  "name": "Shop Owner",
  "email": "owner@example.com",
  "password": "password123",
  "phone": "9876543210",
  "district": "Pune",
  "role": "SHOPKEEPER"
}

Login:
POST http://localhost:8080/auth/login
Body: {
  "email": "owner@example.com",
  "password": "password123"
}

Add Shop:
POST http://localhost:8080/shops
Headers: Authorization: Bearer <token>
Body: {
  "name": "My Shop",
  "location": "Pune",
  "phone": "9876543210",
  "description": "Shop description",
  "ownerId": 1
}

Get Shops:
GET http://localhost:8080/shops?ownerId=1
```

---

## ✨ Features Implemented

✅ User Registration (Farmer/Shopkeeper roles)
✅ Secure Login with JWT tokens
✅ Shop Management (Add/Edit/Delete)
✅ Role-based routing
✅ Responsive UI design
✅ Form validation
✅ Error handling & toast notifications
✅ Session management

---

## 🎯 Next Steps

1. ✅ Register a shopkeeper account
2. ✅ Create multiple shops
3. ✅ Add products to shops
4. ✅ Register a farmer account
5. ✅ Browse shops as farmer
6. ✅ Test feedback submission

Enjoy using AgroSeva Connect! 🌾
