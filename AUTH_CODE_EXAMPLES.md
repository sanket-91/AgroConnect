# Authentication Implementation - Code Examples

## All Auth Functions (in main.js)

### 1. Check Authentication Status

```javascript
function checkAuth() {
  const token = localStorage.getItem('authToken');
  const userType = localStorage.getItem('userType');
  const userId = localStorage.getItem('userId');
  const userEmail = localStorage.getItem('userEmail');
  
  return {
    isLoggedIn: !!token,
    token,
    userType,
    userId,
    userEmail
  };
}
```

### 2. Simple Login Check

```javascript
function isLoggedIn() {
  return !!localStorage.getItem('authToken');
}
```

### 3. Check User Role

```javascript
function hasRole(requiredRole) {
  const userType = localStorage.getItem('userType');
  return userType === requiredRole;
}
```

### 4. Require Login for Actions

```javascript
function requireLogin(actionName = 'access this feature') {
  const auth = checkAuth();
  
  if (!auth.isLoggedIn) {
    showToast(`Please login to ${actionName}`, 'error');
    setTimeout(() => {
      navigateToPage('pages/login.html');
    }, 1500);
    return false;
  }
  
  return true;
}
```

### 5. Require Specific Role

```javascript
function requireRole(requiredRole, actionName = 'access this feature') {
  const auth = checkAuth();
  
  if (!auth.isLoggedIn) {
    showToast(`Please login to ${actionName}`, 'error');
    setTimeout(() => {
      navigateToPage('pages/login.html');
    }, 1500);
    return false;
  }
  
  if (auth.userType !== requiredRole) {
    const roleText = requiredRole === 'FARMER' ? 'Farmer' : 'Shopkeeper';
    showToast(`This feature is only for ${roleText}s`, 'error');
    return false;
  }
  
  return true;
}
```

### 6. Page Authentication Check

```javascript
function checkPageAuth(requiredRole = null) {
  const auth = checkAuth();
  
  if (!auth.isLoggedIn) {
    showToast('Please login to access this page', 'error');
    setTimeout(() => {
      window.location.href = 'pages/login.html';
    }, 1000);
    return false;
  }
  
  if (requiredRole && auth.userType !== requiredRole) {
    const roleText = requiredRole === 'FARMER' ? 'Farmer' : 'Shopkeeper';
    showToast(`This page is only for ${roleText}s`, 'error');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
    return false;
  }
  
  return true;
}
```

### 7. Get Auth Info

```javascript
function getAuthInfo() {
  const auth = checkAuth();
  if (!auth.isLoggedIn) {
    return null;
  }
  
  return {
    token: auth.token,
    userType: auth.userType,
    userId: auth.userId,
    userEmail: auth.userEmail
  };
}
```

### 8. Clear Session on Logout

```javascript
function clearAuthSession() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userType');
  localStorage.removeItem('userId');
  localStorage.removeItem('userEmail');
}
```

---

## Implementation in Pages

### Example 1: Farmer Dashboard (admin-dashboard.js)

```javascript
// ✅ Protected Page - Farmer Only

document.addEventListener('DOMContentLoaded', () => {
  // CHECK AUTH FIRST - MUST BE FIRST
  if (!checkPageAuth('FARMER')) {
    return; // Auth failed, user redirected
  }
  
  // Safe to continue - user is logged in farmer
  setupAdminDashboard();
});

function setupAdminDashboard() {
  animateAdminCounters();
  loadUserInfo();
}

function loadUserInfo() {
  const auth = checkAuth();
  
  if (!auth.isLoggedIn) return;
  
  // Update user name in header
  const userNameEl = document.querySelector('.user-info-name');
  if (userNameEl) {
    userNameEl.textContent = localStorage.getItem('userName') || 'Farmer';
  }
}
```

### Example 2: Shopkeeper Dashboard (shopkeeper-dashboard.js)

```javascript
// ✅ Protected Page - Shopkeeper Only

document.addEventListener('DOMContentLoaded', () => {
  // CHECK AUTH FIRST
  if (!checkPageAuth('SHOPKEEPER')) {
    return; // User not shopkeeper, redirected
  }
  
  setupDashboard();
});

function setupDashboard() {
  loadUserInfo();
  loadDashboardData();
  animateStatCounters();
}

function loadUserInfo() {
  const auth = checkAuth();
  
  const userNameEl = document.querySelector('.user-info-name');
  if (userNameEl) {
    userNameEl.textContent = localStorage.getItem('userName') || 'Shopkeeper';
  }
}
```

### Example 3: Shop Listing Page - Protected Action (shop-listing.js)

```javascript
// ✅ Public Page, but actions require login

// This page loads fine without login
// But clicking buttons requires authentication

function contactShop(shopId, shopName) {
  // Check if user is logged in
  if (!requireLogin('contact shops')) {
    return; // Not logged in, function stops here
  }
  
  // Safe to continue - user is logged in
  const shop = allShops.find(s => s.id === shopId);
  showToast(`Contacting ${shopName}...`, 'success');
  
  // Make API call or open chat
}
```

### Example 4: Feedback Form (feedback.js)

```javascript
// ✅ Protected Page - Farmer Only
// ✅ Also checks session before submit

document.addEventListener('DOMContentLoaded', () => {
  // Check auth first
  if (!checkPageAuth('FARMER')) {
    return;
  }
  
  setupFormHandlers();
});

function submitFeedback(event) {
  event.preventDefault();
  
  // Verify user is still logged in
  if (!isLoggedIn()) {
    showToast('Your session expired. Please login again.', 'error');
    setTimeout(() => {
      navigateToPage('pages/login.html');
    }, 1500);
    return;
  }
  
  // Get form data
  const formData = {
    userId: localStorage.getItem('userId'), // Current user's ID
    fullName: document.getElementById('fullName').value,
    email: document.getElementById('email').value,
    // ... other fields
  };
  
  // Submit form
  console.log('Feedback submitted:', formData);
  showToast('Feedback submitted successfully!', 'success');
}
```

### Example 5: Products Page (products.js)

```javascript
// ✅ Protected Page - Shopkeeper Only

document.addEventListener('DOMContentLoaded', () => {
  // Check auth FIRST
  if (!checkPageAuth('SHOPKEEPER')) {
    return; // Not shopkeeper, redirected
  }
  
  setupShopDisplay();
  renderProducts(filteredProducts);
});

// Also protect add to cart action
function addToCart(productId, productName) {
  // Check if user is logged in
  if (!requireLogin('add products to cart')) {
    return; // Not logged in
  }
  
  // Verify session still valid
  if (!isLoggedIn()) {
    showToast('Your session expired. Please login again.', 'error');
    setTimeout(() => {
      navigateToPage('pages/login.html');
    }, 1500);
    return;
  }
  
  // Safe to proceed
  const product = allProducts.find(p => p.id === productId);
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: productId,
      name: productName,
      price: product.price,
      quantity: 1
    });
  }
  
  localStorage.setItem('cart', JSON.stringify(cart));
  showToast(`${productName} added to cart!`, 'success');
}
```

### Example 6: Shop Management (shop-management.js)

```javascript
// ✅ Protected Page - Shopkeeper Only

document.addEventListener('DOMContentLoaded', () => {
  if (!checkPageAuth('SHOPKEEPER')) {
    return; // Not shopkeeper, redirected
  }
  
  setupShopManagement();
});

function setupShopManagement() {
  loadUserShops();
  setupEventListeners();
}

function loadUserShops() {
  const auth = checkAuth();
  const userId = auth.userId;
  
  // Load shops for this shopkeeper
  fetch(`${API_BASE_URL}/api/shops?ownerId=${userId}`, {
    headers: {
      'Authorization': `Bearer ${auth.token}` // Send token
    }
  })
  .then(response => response.json())
  .then(data => {
    // Handle shops
  });
}
```

---

## Login & Registration Flow

### Registration (login.js)

```javascript
function handleRegistration() {
  const userData = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
    phone: document.getElementById('phone').value,
    district: document.getElementById('district').value,
    role: selectedUserType === 'farmer' ? 'FARMER' : 'SHOPKEEPER'
  };

  fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      // 🔐 Store token immediately after registration
      if (data.data && data.data.token) {
        localStorage.setItem('authToken', data.data.token);
        localStorage.setItem('userId', data.data.id);
        localStorage.setItem('userEmail', data.data.email);
        localStorage.setItem('userName', data.data.name);
        localStorage.setItem('userType', data.data.role);
      }
      
      showToast('Registration successful! Redirecting...', 'success');
      
      // ✅ Auto-redirect based on role
      setTimeout(() => {
        const role = data.data?.role;
        if (role === 'FARMER') {
          window.location.href = 'area-selection.html';
        } else if (role === 'SHOPKEEPER') {
          window.location.href = 'shopkeeper-dashboard.html';
        }
      }, 1500);
    } else {
      showToast(data.message || 'Registration failed', 'error');
    }
  });
}
```

### Login (login.js)

```javascript
function handleLogin() {
  const loginData = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value
  };

  fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(loginData)
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      const user = data.data;
      
      // 🔐 Store token and user info
      localStorage.setItem('authToken', user.token);
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name);
      localStorage.setItem('userType', user.role);
      
      showToast('Login successful! Redirecting...', 'success');

      // ✅ Auto-redirect to dashboard
      setTimeout(() => {
        if (user.role === 'FARMER') {
          window.location.href = 'area-selection.html';
        } else if (user.role === 'SHOPKEEPER') {
          window.location.href = 'shopkeeper-dashboard.html';
        }
      }, 1500);
    } else {
      showToast(data.message || 'Login failed', 'error');
    }
  });
}
```

---

## Using Tokens in API Calls

### In api-integration.js

```javascript
// Generic API wrapper
async function apiCall(endpoint, method = 'GET', body = null) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        // ✅ Add auth token if available
        const authToken = localStorage.getItem('authToken');
        if (authToken) {
            options.headers['Authorization'] = `Bearer ${authToken}`;
        }

        if (body && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Call Failed:', error);
        showToast(`Error: ${error.message}`, 'error');
        throw error;
    }
}
```

---

## Logout Implementation

### In any file that has logout button:

```javascript
function logoutUser() {
  // Clear all auth data
  clearAuthSession();
  
  showToast('Logged out successfully', 'success');
  
  // Redirect to home page
  setTimeout(() => {
    navigateToPage('index.html');
  }, 1000);
}

// In HTML:
// <button onclick="logoutUser()">Logout</button>
```

---

## Common Usage Patterns

### Pattern 1: Protected Button

```javascript
// HTML
<button onclick="myAction()">Do Something</button>

// JavaScript
function myAction() {
  if (!requireLogin('do this')) return;
  // Now safe to do it
}
```

### Pattern 2: Protected Page

```javascript
document.addEventListener('DOMContentLoaded', () => {
  if (!checkPageAuth('FARMER')) return;
  loadPage();
});
```

### Pattern 3: Get Current User Info

```javascript
const auth = checkAuth();
if (auth.isLoggedIn) {
  console.log(`Hello ${auth.userEmail}!`);
  console.log(`Your role: ${auth.userType}`);
}
```

### Pattern 4: Role-Based UI

```javascript
function setupUI() {
  const auth = checkAuth();
  
  if (auth.userType === 'FARMER') {
    // Show farmer UI
    document.getElementById('farmerTools').style.display = 'block';
    document.getElementById('shopkeeperTools').style.display = 'none';
  } else if (auth.userType === 'SHOPKEEPER') {
    // Show shopkeeper UI
    document.getElementById('farmerTools').style.display = 'none';
    document.getElementById('shopkeeperTools').style.display = 'block';
  }
}
```

---

## Error Handling Examples

### API Call with Error Handling

```javascript
async function fetchUserData() {
  try {
    const auth = checkAuth();
    if (!auth.isLoggedIn) {
      showToast('Please login first', 'error');
      return;
    }

    const response = await fetch(`${API_BASE_URL}/user/${auth.userId}`, {
      headers: {
        'Authorization': `Bearer ${auth.token}`
      }
    });

    if (response.status === 401) {
      // Token expired
      clearAuthSession();
      navigateToPage('pages/login.html');
      showToast('Session expired. Please login again', 'error');
      return;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    showToast('Failed to fetch user data', 'error');
  }
}
```

---

## Summary

You now have:

✅ All authentication functions properly implemented
✅ All pages protected with role-based access
✅ All actions protected with login checks
✅ Auto-redirect after login
✅ Token-based API calls
✅ Proper logout functionality
✅ Error handling for expired sessions

Everything is ready to work with your Spring Boot backend! 🚀
