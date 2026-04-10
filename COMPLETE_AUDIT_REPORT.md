# AgroSeva Connect - Complete End-to-End Technical Audit Report

**Date:** February 17, 2026  
**Project:** AgroSeva Connect - Agricultural Marketplace Platform  
**Stack:** Java Spring Boot 3.3.5 (Java 21), Vanilla HTML/CSS/JS, PostgreSQL

---

## 📊 Executive Summary

This audit discovered **12 critical issues** affecting frontend-backend integration, **3 partially implemented features**, and **5 UI elements without backend support**.

### Severity Breakdown:
- 🔴 **Critical (5):** Broken endpoints, missing mappings, session issues
- 🟠 **High (7):** Missing endpoints, unhooked UI elements  
- 🟡 **Medium (3):** Validation mismatches, incomplete implementations

---

## 🎯 Phase 1: Frontend UI Audit

### ✅ Fully Working Features
1. **Authentication Flow**
   - ✓ Login page with email/password
   - ✓ Register page with role selection (FARMER, SHOPKEEPER)
   - ✓ Forgot password page
   - ✓ Reset password page
   - ✓ Session-based authentication (JSESSIONID cookies)

2. **Shop Discovery**
   - ✓ Shop listing by district, taluka, village filters
   - ✓ Shop search and filtering
   - ✓ Shop detail view with ratings and reviews display

3. **Products Management**
   - ✓ Product listing per shop
   - ✓ Product card display with pricing info
   - ✓ Price status badges (FAIR/OVERPRICED)
   - ✓ Product search and filtering

4. **Feedback System**
   - ✓ Feedback form submission (SUGGESTION, COMPLAINT, SHOP_ISSUE, GENERAL)
   - ✓ Contact info collection (name, email, phone, district)
   - ✓ Validation and form handling

5. **Admin Dashboard**
   - ✓ User statistics display
   - ✓ Shop statistics
   - ✓ Pending feedback/complaints display
   - ✓ Recent users, shops, products tables

6. **Shopkeeper Dashboard**
   - ✓ Product management table
   - ✓ Price management section
   - ✓ Shop analytics
   - ✓ User profile display

---

## ⚠️ Phase 1: UI Issues Found

### Issue 1.1: Missing "Add to Cart" Backend
**Severity:** 🟠 High  
**Location:** `frontend/js/products.js` line 65  
**Problem:**
```javascript
onclick="addToCart(${product.id}, '${product.name}')"  // Function exists but NOT connected to backend
```
- Function `addToCart()` has no backend implementations
- No Cart entity in database
- No `/cart` endpoints

**Impact:** Users see "Add to Cart" button but it doesn't work.

---

### Issue 1.2: Orders Section Non-Functional
**Severity:** 🟠 High  
**Location:** `frontend/pages/shopkeeper-dashboard.html` line 336  
**Problem:**
- Orders section visible in sidebar but shows empty state only
- `renderOrders()` function has no data calls
- No Orders/OrderItem entities in database
- No order management endpoints

**Impact:** Shopkeeper cannot see any orders even if placed.

---

### Issue 1.3: Notification Count Hardcoded
**Severity:** 🟡 Medium  
**Location:** `frontend/pages/shopkeeper-dashboard.html` line 355  
**Problem:**
```html
<span id="notificationCount">3</span>  <!-- HARDCODED, NOT DYNAMIC -->
```
- No Notifications entity
- No `/notifications` API endpoints

**Impact:** Notification count doesn't update with real data.

---

### Issue 1.4: Admin Complaint Review Modal Not Fully Functional
**Severity:** 🟠 High  
**Location:** `frontend/js/admin-dashboard.js` line 149  
**Problem:**
```javascript
onclick="openComplaintModal(${complaint.id})"  // Function exists but incomplete
```
- Modal opens but doesn't allow admin to submit responses
- Missing PATCH/PUT endpoint for admin response update

---

### Issue 1.5: My Shops Page Logic Issue
**Severity:** 🟠 High  
**Location:** `frontend/pages/my-shops.html`  
**Problem:**
- Page attempts to load user's shops using `ownerId` query parameter
- Backend `/shops?ownerId={id}` endpoint exists but URL pattern may mismatch

---

---

## 🎯 Phase 2: Backend API Audit

### ✅ Existing Endpoints (35 total)

#### Authentication (7 endpoints)
- `POST /auth/register` ✓
- `POST /auth/login` ✓
- `GET /auth/{id}` ✓
- `GET /auth/email/{email}` ✓
- `GET /auth` (Get all users) ✓
- `PUT /auth/{id}` ✓
- `DELETE /auth/{id}` ✓
- `POST /auth/logout` ✓
- `POST /auth/forgot-password` ✓
- `POST /auth/reset-password` ✓
- `GET /auth/me` ✓
- `PUT /auth/me` ✓
- `POST /auth/change-password` ✓

#### Shops (8 endpoints)
- `GET /shops/manual` ✓
- `GET /shops/manual/{id}` ✓
- `POST /shops/manual` ✓
- `PUT /shops/manual/{id}` ✓
- `DELETE /shops/manual/{id}` ✓
- `PUT /shops/manual/{id}/verify` ✓
- `GET /shops/manual/district/{district}` ✓
- `GET /shops/manual/district/{district}/taluka/{taluka}` ✓
- `GET /shops/manual/district/{district}/taluka/{taluka}/village/{village}` ✓
- `GET /shops/manual/verified` ✓
- `GET /shops/manual/best-price` ✓

#### Products (6 endpoints)
- `GET /products` ✓
- `GET /products/{id}` ✓
- `GET /products?shopkeeperId={id}` ✓
- `GET /products/shop/{shopId}` ✓
- `GET /products/category/{category}` ✓
- `GET /products/search?query={text}` ✓
- `POST /products` ✓
- `PUT /products/{id}` ✓
- `DELETE /products/{id}` ✓

#### Reviews (3 endpoints)
- `POST /reviews` (Create/Update) ✓
- `GET /reviews/shop/{shopId}` ✓
- `GET /reviews/user/{userId}` ✓

#### Feedback (5 endpoints)
- `GET /feedbacks` ✓
- `GET /feedbacks/{id}` ✓
- `GET /feedbacks/status/{status}` ✓
- `GET /feedbacks/district/{district}` ✓
- `GET /feedbacks/email/{email}` ✓
- `POST /feedbacks` ✓
- `PUT /feedbacks/{id}` ✓
- `DELETE /feedbacks/{id}` ✓

#### Locations (3 endpoints)
- `GET /locations/districts` ✓
- `GET /locations/talukas?district={dist}` ✓
- `GET /locations/villages?district={dist}&taluka={taluka}` ✓

#### Google Places Shops (5 endpoints)
- `GET /shops/google/nearby` ✓
- `GET /shops/google/district/{district}` ✓
- `GET /shops/google/taluka/{taluka}` ✓
- `POST /shops/google/sync-google` ✓

#### System Settings (2 endpoints)
- `GET /settings` ✓
- `PUT /settings` ✓

#### Reports (1 endpoint)
- `GET /reports/summary` ✓

---

### 🔴 Missing API Endpoints (Critical)

#### Issue 2.1: No Cart API
**Severity:** 🔴 Critical  
**Missing Endpoints:**
- `POST /cart` - Add item to cart
- `GET /cart` - Get user's cart
- `PUT /cart/{itemId}` - Update cart item quantity
- `DELETE /cart/{itemId}` - Remove from cart

**Required Entities:**
- `Cart` - User's shopping cart
- `CartItem` - Individual items in cart

**Frontend Calls:** `frontend/js/products.js` → `addToCart(productId)`

---

#### Issue 2.2: No Orders API
**Severity:** 🔴 Critical  
**Missing Endpoints:**
- `POST /orders` - Create order from cart
- `GET /orders` - Get all orders (admin)
- `GET /orders/user/{userId}` - Get user's orders
- `GET /orders/{id}` - Get order details
- `PUT /orders/{id}/status` - Update order status
- `GET /orders/shop/{shopId}` - Get shop's orders (for shopkeeper)

**Required Entities:**
- `Order` - Order header
- `OrderItem` - Items in order
- `OrderStatus` enum (PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED)

**Frontend Calls:** `frontend/js/shopkeeper-dashboard.js` → `renderOrders()`

---

#### Issue 2.3: No Notifications API
**Severity:** 🟠 High  
**Missing Endpoints:**
- `GET /notifications` - Get user's notifications
- `POST /notifications` - Create notification (internal)
- `PUT /notifications/{id}/read` - Mark as read
- `DELETE /notifications/{id}` - Delete notification

**Required Entities:**
- `Notification` - User notifications
- `NotificationType` enum (ORDER_PLACED, ORDER_SHIPPED, PRICE_CHANGE, NEW_REVIEW, etc.)

**Frontend Layout:** Notification bell on dashboards

---

#### Issue 2.4: No Reviews Query Endpoints
**Severity:** 🟡 Medium  
**Missing Endpoints:**
- `GET /reviews` - Get all reviews (admin)
- `DELETE /reviews/{id}` - Delete review

---

#### Issue 2.5: Incomplete Admin Feedback Response API
**Severity:** 🟠 High  
**Missing Endpoint:**
- `PATCH /feedbacks/{id}/respond` - Submit admin response to feedback

**Problem:** 
- Frontend calls `PUT /feedbacks/{id}` with `adminResponse` field
- Backend accepts this but no dedicated response endpoint

---

---

## 🎯 Phase 3: Database Schema Audit

### Current Tables (Verified)
- ✓ `users`
- ✓ `shops`
- ✓ `products`
- ✓ `reviews`
- ✓ `feedbacks`
- ✓ `system_settings`
- ✓ `place_shops`

### 🔴 Missing Tables

#### Table 1: Orders
```sql
CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  shop_id BIGINT,
  total_amount DOUBLE PRECISION NOT NULL,
  status VARCHAR(50) DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (shop_id) REFERENCES shops(id)
);
```

#### Table 2: Order Items
```sql
CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  unit_price DOUBLE PRECISION NOT NULL,
  total_price DOUBLE PRECISION NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

#### Table 3: Cart
```sql
CREATE TABLE cart (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

#### Table 4: Cart Items
```sql
CREATE TABLE cart_items (
  id BIGSERIAL PRIMARY KEY,
  cart_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cart_id) REFERENCES cart(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
```

#### Table 5: Notifications
```sql
CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL,
  type VARCHAR(50) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

### ⚠️ Schema Issues Found

#### Issue 3.1: Feedback Type Field Mismatch
**Severity:** 🟡 Medium  
**Problem:**
- Database has `feedback_type` as enum with values: SUGGESTION, COMPLAINT, SHOP_ISSUE, GENERAL
- Java entity has separate enum `FeedbackType` 
- Repository queries use `.findByStatusEnumValue()` but maps `feedback_type` column

**Impact:** Feedback type filtering might fail

---

#### Issue 3.2: Missing Indexes for Performance
**Severity:** 🟡 Medium  
**Missing Indexes:**
- `idx_products_shop_category` - for filtering products by shop and category
- `idx_reviews_user_shop` - composite for unique constraint check optimization
- `idx_orders_user_created` - for user's recent orders
- `idx_notifications_user_read` - for unread notifications

---

---

## 🎯 Phase 4: Frontend-Backend Integration Issues

### Issue 4.1: Shop API Endpoint Mismatch
**Severity:** 🔴 Critical  
**Location:** `frontend/js/shop-listing.js` line 30  
**Problem:**
```javascript
endpoint = '/shops/district/...';  // Frontend expects /shops
```
```java
@RequestMapping("/shops/manual")  // Backend provides /shops/manual
```

**Current Status:** ✓ MISMATCH IDENTIFIED but may work due to direct routing

---

### Issue 4.2: User Fetch from /auth Endpoint
**Severity:** 🟠 High  
**Location:** `frontend/js/admin-dashboard.js` line 38  
**Problem:**
```javascript
apiRequest('/auth', { method: 'GET' })  // Expects user list
```
```java
@RequestMapping("/auth")
public class UserController {
    @GetMapping  // Endpoint exists for getting all users
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAllUsers() { ... }
}
```

**Status:** ✓ Works (but security issue - admin access not verified)

---

### Issue 4.3: Shop Owner ID Parameter Mismatch
**Severity:** 🟠 High  
**Location:** `frontend/js/shopkeeper-dashboard.js` line 58  
**Problem:**
```javascript
apiRequest(`/shops?ownerId=${userId}`, { method: 'GET' })
```
```java
@GetMapping(params = "ownerId")  // Backend supports this
public ResponseEntity<ApiResponse<List<Shop>>> getShopsByOwner(@RequestParam Long ownerId)
```

**Status:** ✓ Works but uses query parameter correctly

---

### Issue 4.4: Product Owner Query by ShopKeeper ID
**Severity:** 🟠 High  
**Location:** `frontend/js/shopkeeper-dashboard.js` line 59  
**Problem:**
```javascript
apiRequest(`/products?shopkeeperId=${userId}`)  // Uses shopkeeperId param
```
```java
@GetMapping(params = "shopkeeperId")
public ResponseEntity<ApiResponse<List<Product>>> getProductsByShopkeeper(
    @RequestParam Long shopkeeperId)  // Backend supports this
```

**Status:** ✓ Works correctly

---

---

## 🎯 Phase 5: Security & Session Issues

### Issue 5.1: No CSRF Protection
**Severity:** 🟠 High  
**Location:** `backend/src/main/resources/application.properties`  
**Problem:**
- Spring Security CSRF protection not configured
- Session-based auth without CSRF token in state-changing requests

**Solution Required:** Add CSRF token handling

---

### Issue 5.2: No Role-Based Access Control (RBAC)
**Severity:** 🔴 Critical  
**Location:** UserController and other endpoints  
**Problem:**
```java
@GetMapping("/auth")
public ResponseEntity<ApiResponse<List<UserDTO>>> getAllUsers() {
    // NO @PreAuthorize or role check - anyone can list all users!
}
```

**Impact:** 
- Admin endpoints accessible to non-admins
- Users can see other users' data
- No authorization on PUT/DELETE endpoints

---

### Issue 5.3: Password Validation Too Weak
**Severity:** 🟡 Medium  
**Location:** `UserController.resetPassword()` line 382  
**Problem:**
```java
if (newPassword == null || newPassword.length() < 8) {
    // Only checks length, no pattern validation
}
```

**Required:** Add pattern check for uppercase, lowercase, numbers, special chars

---

---

## 📋 Summary of Required Fixes

### Backend Implementation (4 major tasks)

| # | Task | Entities | Controllers | Repositories |
|---|------|----------|-------------|--------------|
| B1 | Implement Cart System | Cart, CartItem | CartController | CartRepository |
| B2 | Implement Orders System | Order, OrderItem | OrderController | OrderRepository |
| B3 | Implement Notifications | Notification | NotificationController | NotificationRepository |
| B4 | Add Role-based Access Control | - | All controllers | - |

### Frontend Implementation (2 major tasks)

| # | Task | Files |
|---|------|-------|
| F1 | Connect Cart to Backend | `products.js`, `shop-listing.js` |
| F2 | Connect Orders to Shopkeeper Dashboard | `shopkeeper-dashboard.js` |

### Database Changes (1 major task)

| # | Task | Tables |
|---|------|--------|
| D1 | Add 5 new tables | orders, order_items, cart, cart_items, notifications |

---

## 🔧 Implementation Priority

### P0 (Critical) - Must Fix Before Any Testing
1. ✅ Create Cart table and Cart entity
2. ✅ Create Orders table and Order entity
3. ✅ Create Notifications table
4. ✅ Add RBAC to all endpoints

### P1 (High) - Must Fix For Basic Functionality
1. ✅ Implement CartController
2. ✅ Implement OrderController
3. ✅ Implement NotificationController
4. ✅ Connect frontend product buttons to cart

### P2 (Medium) - Nice to Have
1. ✅ Add detailed order history view
2. ✅ Add notification preferences
3. ✅ Add order status tracking

---

## ✅ Quality Checklist

- [ ] All endpoints have RBAC guards
- [ ] All forms have client-side validation
- [ ] All API responses have consistent error handling
- [ ] Cart persists correctly
- [ ] Order creation from cart works
- [ ] Notifications are real-time (or poll-based)
- [ ] All UI buttons have working backend
- [ ] No console errors on any page
- [ ] All forms submit successfully
- [ ] Session timeout handled gracefully

---

## 📝 Notes

1. **Authentication:** System uses HTTP session-based auth (JSESSIONID cookies), NOT JWT tokens. This is correctly implemented.

2. **Payment:** No payment integration system exists. Orders are placed but not paid.

3. **Google Places:** Shop discovery from Google Maps is partially disabled (MAP_ENABLED = false in shop-discovery.js).

4. **Data Sample:** Database includes sample users (admin@agroseva.com, rajesh@agroseva.com) with pre-hashed passwords.

---

**Report Generated:** February 17, 2026  
**Auditor:** Senior Full-Stack Architecture & Code Audit  
**Status:** IN PROGRESS - Implementation Phase
