# Authentication Flow Diagrams

## 1. Complete Site Access Flow

```
                            🌐 AGROSEVA CONNECT
                                   
                    ┌─────────────────────────────────┐
                    │     LANDING PAGE                │
                    │   (PUBLIC - No Login Required)  │
                    │   index.html                    │
                    └────────────┬────────────────────┘
                                 │
                ┌────────────────┼────────────────┐
                │                │                │
                ▼                ▼                ▼
          ┌──────────────┐ ┌──────────────┐ ┌─────────────┐
          │ REGISTER     │ │ BROWSE SHOP  │ │  AREA SEL   │
          │ (Public)     │ │ (Public)     │ │ (Public)    │
          └──────┬───────┘ └──────┬───────┘ └─────┬───────┘
                 │                │               │
                 │    ✅ Works    │    ✅ Works   │
                 │   Without Login│   Without Login│
                 │                │               │
         ┌───────┴────────────────┴───────────────┴──────┐
         │                                               │
         │    👤 USER WANTS TO DO AN ACTION             │
         │    (Contact, Feedback, Cart, etc)            │
         │                                               │
         └───────────────────┬──────────────────────────┘
                             │
                        ▼ ▼ ▼
                   ┌──────────────┐
                   │ CHECK AUTH   │
                   │ Is token in  │
                   │ localStorage?│
                   └──────┬───────┘
                          │
            ┌─────────────┴─────────────┐
            │                           │
           YES                         NO
            │                           │
            ▼                           ▼
      ✅ PROCEED            ⚠️  SHOW MESSAGE
      WITH ACTION           "Please login"
                                 │
                            Auto-Wait 1.5s
                                 │
                                 ▼
                         📍 REDIRECT TO
                          pages/login.html
                                 │
                        ┌────────┴──────────┐
                        │                   │
                        ▼                   ▼
                  ┌────────────┐    ┌────────────────┐
                  │  LOGIN     │    │ REGISTRATION   │
                  │ FORM       │    │ FORM           │
                  └─────┬──────┘    └────────┬───────┘
                        │                   │
                        └────────┬──────────┘
                                 │
                     ✅ Credentials Verified
                     ✅ JWT Token Generated
                     ✅ Token Stored
                                 │
                                 ▼
                          🔐 AUTO-LOGIN
                                 │
                        ┌────────┴────────┐
                        │                 │
                    IF FARMER        IF SHOPKEEPER
                        │                 │
                        ▼                 ▼
            ┌──────────────────┐  ┌───────────────────┐
            │ AREA SELECTION   │  │ DASHBOARD         │
            │ (auto-redirect)  │  │ (auto-redirect)   │
            │                  │  │                   │
            │ Can now:         │  │ Can now:          │
            │ ✅ View shops    │  │ ✅ Manage shops   │
            │ ✅ Browse shops  │  │ ✅ Add products   │
            │ ✅ Submit Feedback│ │ ✅ View analytics │
            │ ✅ Contact shop  │  │ ✅ Manage inventory│
            │ ❌ Manage shops  │  │ ❌ Submit feedback│
            └──────────────────┘  └───────────────────┘
```

---

## 2. Authentication Check Flow

```
         ┌──────────────────────────┐
         │  USER CLICKS A BUTTON    │
         │  (e.g., Contact Shop)    │
         └────────────┬─────────────┘
                      │
                      ▼
         ┌─────────────────────────────────┐
         │ requireLogin() is CALLED        │
         │ (From main.js)                  │
         └────────────┬────────────────────┘
                      │
                      ▼
         ┌─────────────────────────────────┐
         │ CHECK: Is authToken in localStorage?
         └────────────┬────────────────────┘
                      │
         ┌────────────┴────────────────┐
         │                             │
        YES                           NO
         │                             │
         ▼                             ▼
    ✅ TOKEN           ⚠️  NO TOKEN
    FOUND              FOUND
         │                             │
         │                  showToast('Please login to...')
         │                             │
         │                      setTimeout(1500ms)
         │                             │
         │                  navigateToPage('pages/login.html')
         │                             │
         │                   RETURN FALSE (stop function)
         │                             │
         ▼                             ▼
    Continue          Redirect & Stop
    with action
```

---

## 3. Page Protection Flow

```
         USER NAVIGATES TO PROTECTED PAGE
         e.g., /pages/admin-dashboard.html
                      │
                      ▼
         ┌─────────────────────────────┐
         │ HTML page starts loading    │
         │ JavaScript files load       │
         └────────────┬────────────────┘
                      │
                      ▼
         ┌────────────────────────────────────┐
         │ DOMContentLoaded event fires       │
         │ (Page is ready for interaction)    │
         └────────────┬─────────────────────┘
                      │
                      ▼ ⚠️  IMPORTANT!
         ┌────────────────────────────────────┐
         │ checkPageAuth('FARMER') is CALLED  │
         │ (MUST BE FIRST before anything!)   │
         └────────────┬─────────────────────┘
                      │
         ┌────────────┴──────────────────────────┐
         │                                       │
         ▼                                       ▼
    ┌──────────────────────────┐      ┌──────────────────────┐
    │ Is User Logged In?       │      │ Is User Logged In?   │
    │ (Has authToken?)         │      │ (Has authToken?)     │
    └──────────┬───────────────┘      └──────────┬───────────┘
               │                                 │
              YES                               NO
               │                                 │
               ▼                                 ▼
    ┌──────────────────────────┐      ⚠️ NOT LOGGED IN
    │ Is User's Role Correct?  │
    │ (userType === 'FARMER')  │      showToast('Please login')
    └──────────┬───────────────┘               │
               │                       setTimeout(1000ms)
         ┌─────┴─────┐                        │
         │           │                  redirect to
        YES          NO                  pages/login.html
         │           │                        │
         ▼           ▼                        ▼
      ✅          ⚠️             ╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌
    Continue    WRONG ROLE      PAGE NEVER LOADS
    Loading         │           USER SEES LOGIN PAGE
    Page       showToast         RETURN FALSE
                   │
        "This page is         (Page setup never happens)
         only for..."
                   │
         setTimeout(1000ms)
                   │
          redirect to
           index.html
                   │
                   ▼
           ╌╌╌╌╌╌╌╌╌╌╌╌╌╌
           PAGE NEVER LOADS
           USER REDIRECTED HOME
           RETURN FALSE
```

---

## 4. User Type Flow

```
                    USER REGISTERS
                           │
                    ┌──────┴──────┐
                    │             │
                    ▼             ▼
              FARMER         SHOPKEEPER
              ROLE            ROLE
                    │             │
     ┌──────────────┘             └──────────────┐
     │                                           │
     │ Auto-Login                    Auto-Login  │
     │ (Token Generated)             (Token Gen) │
     │                                           │
     │ Auto-Redirect to              Auto-Redirect
     │ area-selection.html           to Dashboard
     │                                           │
     ▼                                           ▼
┌──────────────────────────┐    ┌─────────────────────────────┐
│   FARMER CAN ACCESS      │    │  SHOPKEEPER CAN ACCESS      │
├──────────────────────────┤    ├─────────────────────────────┤
│ ✅ Landing Page          │    │ ✅ Landing Page             │
│ ✅ Area Selection        │    │ ✅ Shop Listing             │
│ ✅ Shop Listing          │    │ ✅ Area Selection           │
│ ✅ Admin Dashboard       │    │ ✅ Shopkeeper Dashboard     │
│ ✅ Feedback Page         │    │ ✅ My Shops Page            │
│ ✅ Contact Shops         │    │ ✅ Products Page            │
│ ✅ View Products         │    │ ✅ Shop Management          │
│ ✅ Browse Products       │    │ ✅ Add/Edit Products        │
│                          │    │ ✅ View Analytics           │
│ ❌ Shopkeeper Dashboard  │    │                             │
│ ❌ My Shops              │    │ ❌ Admin Dashboard          │
│ ❌ Products (manage)     │    │ ❌ Feedback Page            │
│ ❌ Shop Management       │    │ ❌ Submit Feedback          │
└──────────────────────────┘    └─────────────────────────────┘
```

---

## 5. Storage & Token Management

```
┌─────────────────────────────────────────────────────────┐
│              BROWSER localStorage                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  🔐 authToken  → "eyJhbGciOiJIUzI1NiIsInR5cCI..."     │
│                                                          │
│  👤 userId     → "12345"                               │
│                                                          │
│  👨‍🌾 userType    → "FARMER" or "SHOPKEEPER"              │
│                                                          │
│  📧 userEmail  → "user@example.com"                     │
│                                                          │
│  👤 userName   → "Raj Kumar"                            │
│                                                          │
└────────────────┬──────────────────────────────────────┘
                 │
        USED BY ALL AUTH FUNCTIONS:
                 │
    ┌────────────┼─────────────────────┐
    │            │                     │
    ▼            ▼                     ▼
checkAuth()  hasRole()           requireLogin()
    │            │                     │
    └────────────┴─────────────────────┘
                 │
              ALSO USED BY:
                 │
         ┌──────┴──────┬──────────────┐
         │             │              │
         ▼             ▼              ▼
    API CALLS    PAGE PROTECTION   ERROR CHECKS
    (Token       (Page Auth)        (Session)
     Sent with
     requests)
```

---

## 6. Logout Flow

```
              ┌─────────────────────┐
              │ LOGOUT BUTTON CLICKED│
              └──────────┬───────────┘
                         │
                         ▼
              ┌─────────────────────┐
              │ logoutUser()        │
              │ function called     │
              └──────────┬───────────┘
                         │
                         ▼
              ┌─────────────────────┐
              │ clearAuthSession()  │
              │ REMOVE:             │
              │ • authToken         │
              │ • userId            │
              │ • userType          │
              │ • userEmail         │
              │ • userName          │
              └──────────┬───────────┘
                         │
                         ▼
              ┌─────────────────────┐
              │ Show Toast Message  │
              │ "Logged out         │
              │  successfully"      │
              └──────────┬───────────┘
                         │
                  setTimeout(1000ms)
                         │
                         ▼
              ┌─────────────────────┐
              │ navigateToPage()    │
              │ Redirect to         │
              │ index.html          │
              └──────────┬───────────┘
                         │
                         ▼
            ┌──────────────────────────┐
            │  BACK ON PUBLIC SITE     │
            │  (Landing Page)          │
            │                          │
            │  All tokens cleared      │
            │  No longer logged in     │
            │  Must login to use       │
            │  protected features      │
            └──────────────────────────┘
```

---

## 7. Session Verification on Actions

```
    USER PERFORMS ACTION (Submit Form, Add to Cart, etc)
                    │
                    ▼
         ┌────────────────────────────┐
         │ submitFeedback() function  │
         │ is called                  │
         └────────────┬───────────────┘
                      │
                      ▼
         ┌────────────────────────────┐
         │ Check: isLoggedIn()?       │
         │ (Does authToken exist?)    │
         └────────────┬───────────────┘
                      │
          ┌───────────┴───────────┐
         YES                     NO
          │                       │
          ▼                       ▼
    Token Still          ❌ Session Expired
    Valid                   │
          │          showToast('Session expired')
          │                   │
          │           setTimeout(1500ms)
          │                   │
          │          navigateToPage('pages/login.html')
          │                   │
          ▼                   ▼
    ✅ Continue      ╌╌╌╌╌╌╌╌╌╌╌╌╌╌
    Get Form Data   REDIRECT TO LOGIN
    Validate        User must login again
    Submit          
```

---

## 8. API Call with Token

```
              FRONTEND CODE
              ┌──────────────────┐
              │ fetch('/api/..') │
              └────────┬─────────┘
                       │
                       ▼
    ┌──────────────────────────────────┐
    │ READ authToken FROM localStorage │
    │ token = "eyJhbGc..."             │
    └─────────────┬────────────────────┘
                  │
                  ▼
    ┌──────────────────────────────────┐
    │ BUILD HEADERS:                   │
    │ {                                │
    │   'Content-Type': 'application..'│
    │   'Authorization': 'Bearer ...'  │
    │ }                                │
    └─────────────┬────────────────────┘
                  │
                  ▼
    ┌──────────────────────────────────┐
    │ SEND REQUEST TO BACKEND:         │
    │ GET /api/shops HTTP/1.1          │
    │ Authorization: Bearer eyJhbGc... │
    └─────────────┬────────────────────┘
                  │
                  ▼ NETWORK
                  │
              ┌────────────┐
              │  BACKEND   │
              └────┬───────┘
                   │
                   ▼
    ┌──────────────────────────────────┐
    │ VERIFY TOKEN:                    │
    │ • Is token valid?                │
    │ • Has not expired?               │
    │ • Is user authorized?            │
    └─────────────┬────────────────────┘
                  │
       ┌──────────┴──────────┐
      YES                   NO
       │                     │
       ▼                     ▼
    ✅ PROCEED           ❌ RETURN 401
    Process Request      Unauthorized
    Return Data          │
                   Frontend receives 401
                   →logoutUser()
                   →redirect to login
```

---

## 9. All 8 Functions Quick Reference

```
                    MAIN.JS AUTH FUNCTIONS
                            │
        ┌───────────────────┬┼┬───────────────────┐
        │                   │ │                   │
        ▼                   ▼ ▼                   ▼
    ┌─────────┐      ┌──────────┐      ┌─────────────────┐
    │check    │      │isLogged  │      │hasRole()        │
    │Auth()   │      │In()      │      │                 │
    │         │      │          │      │Returns:         │
    │Returns: │      │Returns:  │      │true/false       │
    │{isLoggedIn,     │true/false│      │Usage: if        │
    │token,   │      │Usage:if( │      │(hasRole...) {}  │
    │userType,│      │isLogged) │      │                 │
    │userId,  │      │{}        │      │                 │
    │userEmail│      │          │      │                 │
    │}        │      │          │      │                 │
    └─────────┘      └──────────┘      └─────────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
    ┌──────────┐      ┌────────────┐      ┌─────────────┐
    │require   │      │require     │      │checkPage    │
    │Login()   │      │Role()      │      │Auth()       │
    │          │      │            │      │             │
    │For       │      │For         │      │For          │
    │actions   │      │role-based  │      │page load    │
    │          │      │actions     │      │protection   │
    │Returns:  │      │            │      │             │
    │true/false│      │Returns:    │      │Returns:     │
    │          │      │true/false  │      │true/false   │
    │If false: │      │            │      │             │
    │Shows     │      │If false:   │      │If false:    │
    │message & │      │Shows       │      │Auto-        │
    │redirects │      │message     │      │redirects    │
    └──────────┘      └────────────┘      └─────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
    ┌──────────┐      ┌────────────┐      ┌──────────────┐
    │getAuth   │      │clearAuth   │      │(ALL READY)   │
    │Info()    │      │Session()   │      │              │
    │          │      │            │      │Everything    │
    │Returns:  │      │Clears:     │      │you need is   │
    │{token,   │      │• authToken │      │implemented   │
    │userType, │      │• userId    │      │              │
    │userId,   │      │• userType  │      │Ready for     │
    │userEmail}│      │• userEmail │      │production!   │
    │          │      │• userName  │      │              │
    │(or null) │      │            │      │              │
    │          │      │Used for:   │      │              │
    │          │      │Logout      │      │              │
    └──────────┘      └────────────┘      └──────────────┘
```

---

## Complete User Journey Map

```
                        ┌─────────────┐
                        │ VISIT SITE  │
                        │ index.html  │
                        └──────┬──────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
              OPTION A:           OPTION B:
              New User            Returning
                    │             User
                    │                 │
                    ▼                 ▼
            ┌──────────────┐    ┌────────────────┐
            │ REGISTER     │    │ ALREADY HAS    │
            │ FORM         │    │ TOKEN IN       │
            │              │    │ STORAGE        │
            └─────┬────────┘    └────────┬───────┘
                  │                      │
         SELECT ROLE:              LOGIN IF
         • FARMER                  NEEDED
         • SHOPKEEPER              │
                  │                │
                  ▼                ▼
         ┌────────────────┐  ┌──────────────────┐
         │ SUBMIT FORM    │  │ CHECK: Do they   │
         │                │  │ have a token?    │
         └────────┬───────┘  │ (isLoggedIn)     │
                  │          └────────┬─────────┘
                  │                   │
        BACKEND   │         ┌─────────┴──────────┐
        PROCESSES │         │                    │
        CREATES   │        YES                  NO
        ACCOUNT   │         │                    │
        HASHES    │         ▼                    ▼
        PASSWORD  │    CONTINUE      SHOW MESSAGE
        RETURNS   │    WITH SITE      "LOGIN FIRST"
        TOKEN     │         │                    │
                  │         │          REDIRECT TO
                  ▼         │          login.html
         ┌────────────────┐ │                    │
         │ AUTO-LOGIN     │ │                    │
         │ Store Token    │ │                    │
         │ in Storage     │ │                    │
         └────────┬───────┘ │                    │
                  │         │                    │
    AUTO-REDIRECT │         │                    │
    BASED ON ROLE │         │                    │
                  │         │                    │
         ┌────────┴────┐    │                    │
         │             │    │                    │
      FARMER       SHOPKEEPER
         │             │
         ▼             ▼
   area-selection dashboard
   .html             .html
         │             │
         └────┬────────┘
              ▼
         ✅ USER CAN NOW:
            
         BOTH CAN:
         • Browse shops
         • View products
         • Submit feedback (F)
         • Contact shops
         
         FARMER ONLY:
         • Submit feedback
         • View feedback page
         • Browse area-wise
         
         SHOPKEEPER ONLY:
         • Manage shops
         • Add products
         • View analytics
         
              │
          LATER: LOGOUT
              │
              ▼
         Clear All Tokens
              │
              ▼
         Back to Landing Page
              │
              ▼
         🔐 Back to Public Access
```

---

## Quick Decision Tree

```
                       USER ACTION?
                            │
            ┌───────────────┬┼┬───────────────┐
            │               │ │               │
       CLICK         NAVIGATE      SUBMIT      PAGE
       BUTTON         TO PAGE       FORM       LOAD
            │               │         │         │
            ▼               ▼         ▼         ▼
      requireLogin  checkPageAuth session  checkPageAuth
      ()             ()         check()      ()
            │               │       │         │
    ┌───────┴─────────┐     │   ┌───┴────┐    │
    │                 │     │   │        │    │
   YES               NO    ✅   │       NO   NO
    │                 │    CONTINUE  │    │
    ▼                 ▼             ▼    ▼
 PROCEED     SHOW MSG  AUTO-    SHOW     REDIRECT
             REDIRECT  LOGIN    ERROR    TO LOGIN
             1.5s                MESSAGE
```

---

All diagrams show how your authentication system works from every angle! 🎯
