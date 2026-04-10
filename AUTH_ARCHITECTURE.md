# Session-Based Authentication Architecture ✅

**After Fixes** | February 8, 2026

---

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          BROWSER                                    │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐ │
│  │ sessionStorage│  │ localStorage │  │  HTTP Cookies (Auto)    │ │
│  ├──────────────┤  ├──────────────┤  ├──────────────────────────┤ │
│  │ sessionActive│  │ role (cached)│  │ JSESSIONID=abc123...    │ │
│  │ role         │  │ name (cache) │  │ Path=/api              │ │
│  │ name         │  │ email (cache)│  │ HttpOnly=true          │ │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘ │
│         ↓                    ↓                    ↓                  │
│  Display only        Display only       AUTO sent with requests    │
│  (No auth tokens)    (Fallback)         (CREDENTIALS MODE)        │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │              Frontend JavaScript                            │  │
│  │  isAuthenticated() → checks sessionActive                   │  │
│  │  apiRequest() → includes credentials: 'include'            │  │
│  │  getUserInfo() → reads from sessionStorage                  │  │
│  │  storeUserSession() → saves display info only              │  │
│  └─────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
                                    ↕
                    HTTP/HTTPS Connection (CORS: localhost:3000)
                                    ↕
┌──────────────────────────────────────────────────────────────────────┐
│                        BACKEND (Java Spring Boot)                    │
│                                                                      │
│  Request arrives with JSESSIONID cookie                             │
│  ↓                                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Spring Security Filter Chain                              │   │
│  │  1. CORS Filter → Validates Origin is allowed              │   │
│  │  2. Session Manager → Finds session by JSESSIONID         │   │
│  │  3. SecurityContext → Loads auth from session             │   │
│  │  4. Authorization → Checks role/permissions               │   │
│  └─────────────────────────────────────────────────────────────┘   │
│  ↓                                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  HttpSession (Server-side)                                 │   │
│  │  ├─ userId: 1                                              │   │
│  │  ├─ userEmail: user@example.com                            │   │
│  │  ├─ userRole: FARMER                                       │   │
│  │  ├─ SPRING_SECURITY_CONTEXT (auth object)                 │   │
│  │  └─ Timeout: 30 minutes                                    │   │
│  └─────────────────────────────────────────────────────────────┘   │
│  ↓                                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Controller Processes Request                              │   │
│  │  Returns: 200 OK (if authorized)                          │   │
│  │  Returns: 401 Unauthorized (no session)                    │   │
│  │  Returns: 403 Forbidden (wrong role)                       │   │
│  └─────────────────────────────────────────────────────────────┘   │
│  ↓                                                                   │
│  Response headers:                                                  │
│  Set-Cookie: JSESSIONID=new_value (on login)                       │
│  Connection: keep-alive                                            │
│  Transfer-Encoding: chunked                                        │
│  {"success": true, "data": {...}}                                  │
└──────────────────────────────────────────────────────────────────────┘
                                    ↕
                    Response arrives at browser
                         (Cookie stored)
                                    ↕
                          Cycle repeats
```

---

## Authentication Flow (Step-by-Step)

### Step 1: User Registration

```
Frontend                              Backend
-------                               ------
User fills form
   ↓
Validate form (6+ chars password,     
valid email, 10-digit phone)
   ↓
POST /auth/register ─────────────────→ Validate email not duplicate
(body: {email, password, role})       Check phone not duplicate
                                       Create new User entity
                                       Encode password with BCrypt(12)
                                       Save to PostgreSQL
                                       ← Return 201 Created
                                       {data: {id, name, email, role}}
User info stored in sessionStorage
```

### Step 2: User Login

```
Frontend                              Backend
-------                               ------
User enters email/password
   ↓
Validate form (not empty)
   ↓
POST /auth/login ──────────────────→ Find user by email
(body: {email, password})            Validate password with BCrypt
                                      Check account not inactive
                                      ← Validate role matches
                                      
                                      Create HTTP Session:
                                      session.setMaxInactiveInterval(30*60)
                                      session.setAttribute("userId", 1)
                                      session.setAttribute("userRole", "FARMER")
                                      
                                      Create SecurityContext with authorities
                                      Save to session:
                                      session.setAttribute(SPRING_SECURITY_CONTEXT_KEY, context)
                                      
                                      Generate JSESSIONID cookie
                                      ← Response header:
                                         Set-Cookie: JSESSIONID=abc123;
                                           Path=/api; HttpOnly; SameSite=Lax
                                      ← Response body:
                                         {success: true, data: {id, name, role}}

Browser auto-stores JSESSIONID cookie
   ↓
storeUserSession(role, name, id)
- sessionStorage.sessionActive = 'true'
- sessionStorage.role = 'FARMER'
- sessionStorage.name = 'John'
- Display user name in UI
   ↓
Redirect to dashboard (by role)
```

### Step 3: Authenticated Request (e.g. GET /shops)

```
Frontend                              Backend
-------                               ------
User clicks "View Shops"
   ↓
GET /shops ────────────────────────→ Browser auto-includes:
                                     Cookie: JSESSIONID=abc123
                                        ↓
                                     Spring Session Manager finds session
                                     by JSESSIONID from cookie
                                        ↓
                                     Load SecurityContext from session
                                     Load userId, userRole from session
                                        ↓
                                     Spring Security checks role:
                                     @HasAnyRole("FARMER", "SHOPKEEPER", "USER")
                                        ↓
                                     UserController.getShops()
                                     Query shops from database
                                     ← Return 200 OK
                                     [{id: 1, name: "Shop1", ...}]

Parse response JSON
   ↓
Display shops list
```

### Step 4: Session Timeout

```
After 30 minutes of NO requests:

BACKEND keeps HttpSession
Timer: 30 min ← Session inactive threshold reached
   ↓
Session invalidated by Tomcat/Spring
   ↓
User click button:
GET /dashboard ──────────────────→ Browser sends JSESSIONID
                                   ↓
                                   Spring looks up session
                                   ← Session not found (expired)
                                   ← Return 401 Unauthorized
                                   {error: "Session expired"}

Frontend receives 401
   ↓
apiRequest() catches 401
   ↓
clearAuthSession()
sessionStorage.removeItem('sessionActive')
   ↓
Show toast: "Session expired. Please login again."
   ↓
Redirect to login page
```

### Step 5: Logout

```
Frontend                              Backend
-------                               ------
User clicks "Logout"
   ↓
POST /auth/logout ─────────────────→ Browser sends: Cookie: JSESSIONID=abc123
                                      ↓
                                      Invalidate session
                                      SecurityContextHolder.clearContext()
                                      HttpSession.invalidate()
                                      ← Return 200 OK

clearAuthSession()
- sessionStorage.removeItem('sessionActive')
- sessionStorage.removeItem('role')
- sessionStorage.removeItem('name')
- localStorage.removeItem('role')  (fallback)
   ↓
Show toast: "Logged out successfully!"
   ↓
Redirect to login.html
   ↓
Browser back-button attempt
   ↓
protectBrowserBackForAuth() intercepts
   ↓
Redirect to login (not allowed to go back)
```

---

## Why Session-Based Auth (Not Bearer Tokens)

### Session-Based (✅ What We Use Now)
```
Login: Browser stores JSESSIONID cookie automatically
Request: Browser sends cookie with every request (automatic)
Backend: Looks up session by JSESSIONID, loads auth context
Logout: Session invalidated, cookie becomes invalid
Security: Cookie is HttpOnly (JS can't steal it), SameSite=Lax (CSRF protection)
```

**Pros:**
- ✅ Automatic cookie transmission
- ✅ Server-side session storage (secure)
- ✅ Browser handles automatically (no manual header injection)
- ✅ Built-in CSRF protection with SameSite

**Cons:**
- ✗ Scaling requires session persistence (Redis/Memcached)
- ✗ Not suitable for mobile apps without modification

---

### Bearer Tokens (❌ Old Broken Approach)
```
Login: Backend returns token to frontend
Store: Frontend saves token in sessionStorage
Request: Frontend manually adds Authorization: Bearer <token> header
Backend: Parses header, validates token
Logout: Frontend clears token
Issue: Can't send token AND session together - conflict!
```

**Problems with our old implementation:**
- ✗ Frontend tried to use Bearer tokens with session-based backend
- ✗ Backend only recognized session cookies, not Bearer tokens
- ✗ Mixed two auth systems = doesn't work
- ✗ CORS issue: wildcard origins prevent cookie sending

---

## CORS & Security

### Cookie Transmission Requirements

```
For browser to send cookies in cross-origin requests:

1. Backend CORS must specify exact origins (NOT wildcards)
   ❌ WRONG: setAllowedOrigins(["*"])
   ✅ RIGHT: setAllowedOrigins(["http://localhost:3000"])

2. Backend must allow credentials
   ✅ setAllowCredentials(true)

3. Frontend must request with credentials mode
   ✅ fetch(url, { credentials: 'include' })

4. Cookie must not be HttpOnly... WAIT!
   - For auth, HttpOnly is GOOD (prevents XSS theft)
   - Browser still sends HttpOnly cookies automatically
   - JS just can't read them (that's the point!)
```

### What Our Configuration Does

```properties
# application.properties
server.servlet.session.cookie.http-only=true
# ↓
# JavaScript cannot access the JSESSIONID cookie
# HTTPS: Prevents XSS (cross-site scripting) attacks
# Browser still sends it with every request automatically

server.servlet.session.cookie.same-site=lax
# ↓
# Prevents CSRF (cross-site request forgery) attacks
# Allows legitimate same-site requests
# Allows top-level navigation (user clicks link)

setAllowedOrigins(["http://localhost:3000", ...])
# ↓
# Specific list of allowed frontend origins
# NOT wildcard ("*")
# Allows browser to transmit cookies safely
```

---

## Session Lifecycle

```
┌─────────────────┐
│   NOT LOGGED IN │
│ (No session)    │
└────────┬────────┘
         │
    POST /login
    (credentials valid)
         │
         ↓
┌─────────────────────────────┐
│  SESSION CREATED            │
│  JSESSIONID=abc123          │
│  Timeout: 30 minutes        │
│  Stored on server           │
│  Sent to browser in cookie  │
└────────┬────────────────────┘
         │
         ├─ Request every 5 min
         │  (within 30 min idle)
         │  Timeout counter RESET
         │
         └─ No request for 30 min
            Timeout counter expires
                 │
                 ↓
         ┌──────────────────────┐
         │ SESSION INVALIDATED  │
         │ JSESSIONID useless   │
         │ Must login again     │
         └──────────────────────┘

At ANY point: POST /logout → Invalidate immediately
```

---

## Comparison: Before vs After

| Aspect | BEFORE (Broken) | AFTER (Fixed) |
|--------|-----------------|---------------|
| **Auth Mechanism** | Mixed (Bearer + Session) | Session-based only ✅ |
| **CORS Origins** | Wildcard `*` | Specific `localhost:3000` ✅ |
| **Cookie Transmission** | Blocked by CORS | Works (specific origin) ✅ |
| **Session Persistence** | Lost after request | Persisted via `requireExplicitSave(true)` ✅ |
| **Frontend Token Storage** | Stored in sessionStorage | Not stored (not needed) ✅ |
| **API Authorization Header** | Bearer token (unused) | Credentials cookie (auto) ✅ |
| **Session Timeout** | Immediate 401 | 30 minutes idle ✅ |
| **Immediate Logout** | Instant | After timeout ✅ |
| **Backend Build** | ❌ Would fail | ✅ Passes |

---

## Security Features

```javascript
// Cookie Protection
HttpOnly: true     // JavaScript can't access or steal the cookie
SameSite: lax      // CSRF protection (cookies only sent to same site)
Secure: false      // Allow HTTP (set true with HTTPS in production)
Path: /api         // Cookie only sent to /api/* endpoints

// Session Protection
SessionFixation: migrateSession()  // New session ID on login
MaxSessions: 1     // Only one active session per user (future: could be 1)
SessionTimeout: 30m // Invalidate inactive sessions

// Output Sanitization
[Jackson] Password: @JsonProperty(access = WRITE_ONLY)  // Never serialize
Response: Hide credentials from API responses

// CORS Protection
AllowedOrigins: specific  // Not wildcard
AllowCredentials: true    // Only with specific origins
PreflightCache: 1 hour    // Reduce preflight overhead
```

---

## Summary

✅ **Session-Based Authentication** is now properly configured:
- ✅ CORS allows cookie transmission
- ✅ Sessions persist across requests
- ✅ Backend creates and validates sessions
- ✅ Frontend has no role in session management (browser handles it)
- ✅ 30-minute timeout for security
- ✅ HttpOnly cookies prevent XSS theft
- ✅ SameSite=Lax prevents CSRF attacks

✅ **No more issues with:**
- ✗ Immediate session expiry
- ✗ Slow/hanging registration
- ✗ Frontend-backend auth sync
- ✗ CORS cookie blocking

---

**Generated:** February 8, 2026 | Architecture v2.0 (Session-Based Auth)
