# Registration API - Test Cases & Responses

## API Endpoint
```
POST http://localhost:8080/api/auth/register
Content-Type: application/json
```

---

## Test Case 1: ✓ Successful Registration

### Request
```json
{
  "name": "Priya Sharma",
  "email": "priya.sharma@agroseva.com",
  "password": "SecurePass123",
  "phone": "9876543210",
  "district": "Pune",
  "role": "FARMER"
}
```

### Expected Response (HTTP 200)
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 5,
    "name": "Priya Sharma",
    "email": "priya.sharma@agroseva.com",
    "password": "$2a$10$...",
    "phone": "9876543210",
    "district": "Pune",
    "taluka": null,
    "village": null,
    "role": "FARMER",
    "verified": false,
    "active": true,
    "createdAt": "2026-02-06T22:45:00",
    "updatedAt": null
  }
}
```

### Server Logs
```
[INFO] - Registration attempt for email: priya.sharma@agroseva.com
[INFO] - Setting default role FARMER for email: priya.sharma@agroseva.com
[INFO] - User registered successfully: priya.sharma@agroseva.com with role: FARMER
```

---

## Test Case 2: ✗ Email Already Registered

### Request
```json
{
  "name": "Rajesh Singh",
  "email": "rajesh@agroseva.com",
  "password": "Test@123456",
  "phone": "9876543211",
  "district": "Nashik",
  "role": "SHOPKEEPER"
}
```

### Expected Response (HTTP 400)
```json
{
  "success": false,
  "message": "Email already registered",
  "data": null
}
```

### Server Logs
```
[INFO] - Registration attempt for email: rajesh@agroseva.com
[WARN] - Registration failed: Email already exists: rajesh@agroseva.com
```

---

## Test Case 3: ✗ Missing Required Field (Email)

### Request
```json
{
  "name": "John Doe",
  "email": "",
  "password": "Test@123456",
  "phone": "9876543212",
  "district": "Pune",
  "role": "FARMER"
}
```

### Expected Response (HTTP 400)
```json
{
  "success": false,
  "message": "Email is required",
  "data": null
}
```

### Server Logs
```
[INFO] - Registration attempt for email: 
[WARN] - Registration failed: Email is empty
```

---

## Test Case 4: ✗ Missing Required Field (Password)

### Request
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "",
  "phone": "9876543212",
  "district": "Pune",
  "role": "FARMER"
}
```

### Expected Response (HTTP 400)
```json
{
  "success": false,
  "message": "Password is required",
  "data": null
}
```

### Server Logs
```
[INFO] - Registration attempt for email: john@example.com
[WARN] - Registration failed: Password is empty for email: john@example.com
```

---

## Test Case 5: ✗ Missing Required Field (Name)

### Request
```json
{
  "name": "",
  "email": "john@example.com",
  "password": "Test@123456",
  "phone": "9876543212",
  "district": "Pune",
  "role": "FARMER"
}
```

### Expected Response (HTTP 400)
```json
{
  "success": false,
  "message": "Name is required",
  "data": null
}
```

---

## Test Case 6: ✗ Missing Required Field (Phone)

### Request
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Test@123456",
  "phone": "",
  "district": "Pune",
  "role": "FARMER"
}
```

### Expected Response (HTTP 400)
```json
{
  "success": false,
  "message": "Phone is required",
  "data": null
}
```

---

## Test Case 7: ✓ Registration Without Role (Default to FARMER)

### Request
```json
{
  "name": "Amit Kumar",
  "email": "amit@agroseva.com",
  "password": "Test@123456",
  "phone": "9876543213",
  "district": "Nashik"
}
```

### Expected Response (HTTP 200)
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 6,
    "name": "Amit Kumar",
    "email": "amit@agroseva.com",
    "password": "$2a$10$...",
    "phone": "9876543213",
    "district": "Nashik",
    "role": "FARMER",
    "verified": false,
    "active": true,
    "createdAt": "2026-02-06T22:50:00",
    "updatedAt": null
  }
}
```

### Server Logs
```
[INFO] - Registration attempt for email: amit@agroseva.com
[INFO] - Setting default role FARMER for email: amit@agroseva.com
[INFO] - User registered successfully: amit@agroseva.com with role: FARMER
```

---

## Test Case 8: ✓ Shopkeeper Registration

### Request
```json
{
  "name": "Shopkeeper User",
  "email": "shopkeeper@agroseva.com",
  "password": "Test@123456",
  "phone": "9876543214",
  "district": "Pune",
  "role": "SHOPKEEPER"
}
```

### Expected Response (HTTP 200)
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 7,
    "name": "Shopkeeper User",
    "email": "shopkeeper@agroseva.com",
    "password": "$2a$10$...",
    "phone": "9876543214",
    "district": "Pune",
    "role": "SHOPKEEPER",
    "verified": false,
    "active": true,
    "createdAt": "2026-02-06T22:55:00",
    "updatedAt": null
  }
}
```

---

## Database Verification Queries

### After Each Successful Registration:

```sql
-- Check new user is in database
SELECT * FROM users WHERE email = 'priya.sharma@agroseva.com';

-- Expected columns:
-- id: 5
-- name: Priya Sharma
-- email: priya.sharma@agroseva.com
-- password: $2a$10$... (bcrypt encrypted)
-- phone: 9876543210
-- district: Pune
-- role: FARMER
-- verified: false
-- active: true
-- created_at: 2026-02-06 22:45:00
```

### List All Users
```sql
SELECT id, name, email, phone, role, created_at FROM users ORDER BY id DESC;
```

### Count by Role
```sql
SELECT role, COUNT(*) as count FROM users GROUP BY role;
```

---

## Frontend Test Verification

### Check Browser Console (F12 → Console)

#### Successful Registration:
```javascript
Registering user with data: {
  name: "Priya Sharma",
  email: "priya.sharma@agroseva.com",
  password: "SecurePass123",
  phone: "9876543210",
  district: "Pune",
  role: "FARMER"
}
Registration response status: 200
Registration response data: {success: true, message: "User registered successfully", data: {...}}
```

#### Failed Registration:
```javascript
Registering user with data: {
  name: "Rajesh Singh",
  email: "rajesh@agroseva.com",
  ...
}
Registration response status: 400
Registration response data: {success: false, message: "Email already registered", data: null}
Registration failed: Email already registered
```

---

## Login After Registration (Auto-Login Test)

### Request to /login endpoint
```json
POST http://localhost:8080/api/auth/login
{
  "email": "priya.sharma@agroseva.com",
  "password": "SecurePass123"
}
```

### Expected Response (HTTP 200)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": 5,
    "email": "priya.sharma@agroseva.com",
    "name": "Priya Sharma",
    "role": "FARMER",
    "token": "dummy-jwt-token-5"
  }
}
```

### Server Logs
```
[INFO] - Login attempt for email: priya.sharma@agroseva.com
[INFO] - Login successful for user: priya.sharma@agroseva.com with role: FARMER
```

### Frontend Auto-Redirect:
- Token stored in localStorage
- User redirected to: `area-selection.html` (for FARMER)
- Or: `shopkeeper-dashboard.html` (for SHOPKEEPER)
- Or: `admin-dashboard.html` (for ADMIN)

---

## Error Handling Summary

| Error | Status | Resolution |
|-------|--------|-----------|
| Email already registered | 400 | Use different email |
| Email is required | 400 | Fill email field |
| Password is required | 400 | Fill password field |
| Name is required | 400 | Fill name field |
| Phone is required | 400 | Fill phone field |
| Database connection error | 500 | Check PostgreSQL running |
| Invalid JSON format | 400 | Verify JSON syntax |

---

**API Version**: 1.0.0
**Last Updated**: 2026-02-06
**Status**: ✓ All endpoints tested and verified
