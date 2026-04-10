/**
 * API Integration Guide for AgroSeva Connect Frontend
 * 
 * This file contains ready-to-use fetch implementations
 * Copy these functions into your JavaScript files as needed.
 */

// ============================================
// CONFIGURATION
// ============================================

const API_BASE_URL = 'http://localhost:8080/api';

// Store JWT token (set after login) - prefer sessionStorage
let authToken = sessionStorage.getItem('authToken') || localStorage.getItem('authToken') || null;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generic fetch wrapper with error handling
 */
async function apiCall(endpoint, method = 'GET', body = null) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        // Add auth token if available
        if (authToken) {
            options.headers['Authorization'] = `Bearer ${authToken}`;
        }

        // Add body for POST/PUT requests
        if (body && (method === 'POST' || method === 'PUT')) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Call Failed:', error);
        showToast(`Error: ${error.message}`, 'error');
        throw error;
    }
}

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

/**
 * Register new user
 * Used in: login.js, signup flow
 */
async function registerUser(userData) {
    return await apiCall('/auth/register', 'POST', {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        phone: userData.phone,
        district: userData.district,
        role: userData.role || 'FARMER'
    });
}

/**
 * Login user and get JWT token
 * Used in: login.js
 */
async function loginUser(email, password, userType) {
    const response = await apiCall('/auth/login', 'POST', {
        email,
        password,
        userType
    });

    // Store token for future requests
    if (response.data && response.data.token) {
        authToken = response.data.token;
        try {
            // Prefer sessionStorage for sensitive token
            sessionStorage.setItem('authToken', authToken);
        } catch (e) {}

        // If a global helper exists, use it to store full session info
        if (typeof storeUserSession === 'function') {
            try {
                storeUserSession(response.data.token, response.data.role || userType, response.data.name, response.data.id || response.data.userId, email);
            } catch (e) {
                // fallback to basic storage
                localStorage.setItem('userId', response.data.userId || '');
                localStorage.setItem('userEmail', email || '');
                localStorage.setItem('userType', userType || '');
            }
        } else {
            localStorage.setItem('userId', response.data.userId || '');
            localStorage.setItem('userEmail', email || '');
            localStorage.setItem('userType', userType || '');
        }
    }

    return response;
}

/**
 * Get user profile
 * Used in: dashboards
 */
async function getUserProfile(userId) {
    return await apiCall(`/auth/${userId}`, 'GET');
}

/**
 * Update user profile
 * Used in: user settings/profile page
 */
async function updateUserProfile(userId, userData) {
    return await apiCall(`/auth/${userId}`, 'PUT', userData);
}

/**
 * Logout user
 * Used in: logout functionality
 */
function logoutUser() {
    authToken = null;
    try { sessionStorage.removeItem('authToken'); } catch (e) {}
    try { sessionStorage.removeItem('userType'); } catch (e) {}
    try { sessionStorage.removeItem('userId'); } catch (e) {}
    try { sessionStorage.removeItem('userEmail'); } catch (e) {}
    if (typeof clearAuthSession === 'function') {
        try { clearAuthSession(); } catch (e) {}
    }
    // Ensure redirect to login page
    try { window.location.replace(resolvePagePath('login.html')); } catch (e) { window.location.href = '/pages/login.html'; }
}

// ============================================
// SHOP ENDPOINTS
// ============================================

/**
 * Get all shops
 * Used in: shop-listing.js
 */
async function getAllShops() {
    return await apiCall('/shops/manual', 'GET');
}

/**
 * Get shops by district
 * Used in: shop-listing.js - location filter
 */
async function getShopsByDistrict(district) {
    return await apiCall(`/shops/manual/district/${encodeURIComponent(district)}`, 'GET');
}

/**
 * Get shops by district and taluka
 * Used in: shop-listing.js - detailed location filter
 */
async function getShopsByLocation(district, taluka) {
    return await apiCall(`/shops/manual/district/${encodeURIComponent(district)}/taluka/${encodeURIComponent(taluka)}`, 'GET');
}

/**
 * Get verified shops only
 * Used in: shop-listing.js - verified filter
 */
async function getVerifiedShops() {
    return await apiCall('/shops/manual/verified', 'GET');
}

/**
 * Get single shop details
 * Used in: shop detail page
 */
async function getShopById(shopId) {
    return await apiCall(`/shops/manual/${shopId}`, 'GET');
}

/**
 * Create new shop (Admin/Shopkeeper only)
 * Used in: admin dashboard - add shop modal
 */
async function createShop(shopData) {
    return await apiCall('/shops/manual', 'POST', {
        ownerId: shopData.ownerId,
        name: shopData.name,
        description: shopData.description,
        location: shopData.location,
        phone: shopData.phone,
        email: shopData.email,
        district: shopData.district,
        taluka: shopData.taluka,
        village: shopData.village,
        rating: shopData.rating || 0
    });
}

/**
 * Update shop details
 * Used in: shop management
 */
async function updateShop(shopId, shopData) {
    return await apiCall(`/shops/manual/${shopId}`, 'PUT', shopData);
}

/**
 * Delete shop
 * Used in: admin dashboard
 */
async function deleteShop(shopId) {
    return await apiCall(`/shops/manual/${shopId}`, 'DELETE');
}

// ============================================
// PRODUCT ENDPOINTS
// ============================================

/**
 * Get all products
 * Used in: products.js
 */
async function getAllProducts() {
    return await apiCall('/products', 'GET');
}

/**
 * Get products by shop
 * Used in: products.js - when viewing specific shop
 */
async function getProductsByShop(shopId) {
    return await apiCall(`/products/shop/${shopId}`, 'GET');
}

/**
 * Search products by name
 * Used in: products.js - search bar
 */
async function searchProducts(query) {
    return await apiCall(`/products/search?query=${encodeURIComponent(query)}`, 'GET');
}

/**
 * Get products by category
 * Used in: products.js - category filter
 */
async function getProductsByCategory(category) {
    return await apiCall(`/products/category/${category}`, 'GET');
}

/**
 * Get single product details
 * Used in: product detail page
 */
async function getProductById(productId) {
    return await apiCall(`/products/${productId}`, 'GET');
}

/**
 * Create new product (Shopkeeper only)
 * Used in: shopkeeper dashboard - add product modal
 */
async function createProduct(productData) {
    return await apiCall('/products', 'POST', {
        shopId: productData.shopId,
        name: productData.name,
        category: productData.category,
        description: productData.description,
        unit: productData.unit,
        price: productData.price,
        originalPrice: productData.originalPrice,
        quantity: productData.quantity,
        priceStatus: productData.priceStatus || 'FAIR',
        active: true
    });
}

/**
 * Update product
 * Used in: shopkeeper dashboard - edit product
 */
async function updateProduct(productId, productData) {
    return await apiCall(`/products/${productId}`, 'PUT', productData);
}

/**
 * Delete product
 * Used in: product management
 */
async function deleteProduct(productId) {
    return await apiCall(`/products/${productId}`, 'DELETE');
}

// ============================================
// FEEDBACK ENDPOINTS
// ============================================

/**
 * Submit feedback/complaint
 * Used in: feedback.js - form submission
 */
async function submitFeedback(feedbackData) {
    return await apiCall('/feedbacks', 'POST', {
        name: feedbackData.name,
        email: feedbackData.email,
        phone: feedbackData.phone,
        district: feedbackData.district,
        feedbackType: feedbackData.feedbackType,
        subject: feedbackData.subject,
        message: feedbackData.message,
        subscribedToUpdates: feedbackData.subscribedToUpdates || false,
        allowContact: feedbackData.allowContact || false
    });
}

/**
 * Get all feedback (Admin only)
 * Used in: admin dashboard
 */
async function getAllFeedback() {
    return await apiCall('/feedbacks', 'GET');
}

/**
 * Get feedback by status (Admin only)
 * Used in: admin dashboard - filter feedback
 */
async function getFeedbackByStatus(status) {
    // Status: PENDING, UNDER_REVIEW, RESOLVED
    return await apiCall(`/feedbacks/status/${status}`, 'GET');
}

/**
 * Get feedback by district
 * Used in: location-based reporting
 */
async function getFeedbackByDistrict(district) {
    return await apiCall(`/feedbacks/district/${district}`, 'GET');
}

/**
 * Get user's own feedback
 * Used in: user dashboard
 */
async function getUserFeedback(email) {
    return await apiCall(`/feedbacks/email/${email}`, 'GET');
}

/**
 * Update feedback status (Admin only)
 * Used in: admin dashboard - resolve complaints
 */
async function updateFeedbackStatus(feedbackId, newStatus) {
    return await apiCall(`/feedbacks/${feedbackId}`, 'PUT', {
        status: newStatus
    });
}

/**
 * Delete feedback (Admin only)
 * Used in: feedback management
 */
async function deleteFeedback(feedbackId) {
    return await apiCall(`/feedbacks/${feedbackId}`, 'DELETE');
}

// ============================================
// EXAMPLE IMPLEMENTATIONS
// ============================================

/**
 * Example: Using in shop-listing.js
 */
async function loadShopsForDisplay() {
    try {
        // Get current location
        const location = getLocationData();
        
        let response;
        if (location && location.district && location.taluka) {
            // Load shops for specific location
            response = await getShopsByLocation(location.district, location.taluka);
        } else if (location && location.district) {
            // Load shops for district only
            response = await getShopsByDistrict(location.district);
        } else {
            // Load all shops
            response = await getAllShops();
        }

        if (response.success && response.data) {
            // response.data contains array of shops
            renderShopsFromAPI(response.data);
        } else {
            showToast('Failed to load shops', 'error');
        }
    } catch (error) {
        console.error('Error loading shops:', error);
    }
}

/**
 * Example: Using in products.js
 */
async function loadProductsForDisplay(shopId) {
    try {
        const response = await getProductsByShop(shopId);
        
        if (response.success && response.data) {
            // response.data contains array of products
            renderProductsFromAPI(response.data);
        } else {
            showToast('Failed to load products', 'error');
        }
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

/**
 * Example: Using in login.js
 */
async function handleLoginWithAPI(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const userType = localStorage.getItem('selectedUserType');

    try {
        const response = await loginUser(email, password, userType);
        
        if (response.success) {
            showToast('Login successful!', 'success');
            
            // Redirect based on user type
            if (userType === 'ADMIN') {
                navigateToPage('/pages/admin-dashboard.html');
            } else if (userType === 'SHOPKEEPER') {
                navigateToPage('/pages/shopkeeper-dashboard.html');
            } else {
                navigateToPage('/pages/area-selection.html');
            }
        } else {
            showToast('Login failed: ' + response.message, 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
    }
}

/**
 * Example: Using in feedback.js
 */
async function submitFeedbackWithAPI(event) {
    event.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        district: localStorage.getItem('selectedDistrict'),
        feedbackType: document.getElementById('feedbackType').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value,
        subscribedToUpdates: document.getElementById('subscribe').checked,
        allowContact: document.getElementById('allowContact').checked
    };

    try {
        const response = await submitFeedback(formData);
        
        if (response.success) {
            showToast('Feedback submitted successfully!', 'success');
            document.getElementById('feedbackForm').reset();
            showSuccessMessage();
        } else {
            showToast('Failed to submit feedback: ' + response.message, 'error');
        }
    } catch (error) {
        console.error('Feedback submission error:', error);
    }
}

// ============================================
// INITIALIZATION
// ============================================

// Check if user is logged in on page load
function checkUserSession() {
    const userEmail = sessionStorage.getItem('userEmail') || localStorage.getItem('userEmail');
    const userType = sessionStorage.getItem('userType') || localStorage.getItem('userType');
    
    if (!userEmail || !userType) {
        // Redirect to login for protected pages
        const protectedPages = [
            '/pages/shopkeeper-dashboard.html',
            '/pages/admin-dashboard.html'
        ];
        
        if (protectedPages.some(page => window.location.pathname.includes(page))) {
            try { window.location.replace(resolvePagePath('login.html')); } catch (e) { window.location.href = '/pages/login.html'; }
        }
    }
}

// Auto-check session on page load
document.addEventListener('DOMContentLoaded', () => {
    checkUserSession();
    // Restore auth token if exists
    authToken = sessionStorage.getItem('authToken') || localStorage.getItem('authToken');
});
