# AgroSeva Connect - Development Setup Checklist

A comprehensive checklist to ensure your development environment is properly configured.

## ✅ Prerequisites Check

### System Requirements
- [ ] **Operating System**: Windows 10/11, macOS 10.14+, or Linux (Ubuntu 18.04+)
- [ ] **RAM**: Minimum 4GB (8GB recommended)
- [ ] **Disk Space**: At least 2GB free space
- [ ] **Internet Connection**: Required for downloading dependencies

### Java Installation
- [ ] Download Java 17 LTS from [Adoptium](https://adoptium.net/) or [Oracle](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html)
- [ ] Run installer and complete installation
- [ ] Verify installation:
  ```bash
  java -version
  javac -version
  ```
- [ ] Add JAVA_HOME to environment variables:
  - **Windows**: Set `JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.x.x`
  - **macOS/Linux**: Add to `~/.bashrc` or `~/.zshrc`: `export JAVA_HOME=/path/to/jdk17`

### Maven Installation
- [ ] Download Maven 3.8.9+ from [Apache Maven](https://maven.apache.org/download.cgi)
- [ ] Extract to desired location (e.g., `C:\Program Files\Maven`)
- [ ] Add to PATH environment variable:
  - **Windows**: `C:\Program Files\Maven\bin`
  - **macOS/Linux**: Add to `~/.bashrc`: `export PATH=$PATH:/path/to/maven/bin`
- [ ] Verify installation:
  ```bash
  mvn --version
  ```

### MySQL Installation
- [ ] Download MySQL 8.0+ from [MySQL Downloads](https://dev.mysql.com/downloads/mysql/)
- [ ] Run installer with default settings
- [ ] During installation, set root password (remember this!)
- [ ] Start MySQL service:
  - **Windows**: Services → MySQL80 → Start
  - **macOS**: System Preferences → MySQL → Start MySQL Server
  - **Linux**: `sudo systemctl start mysql`
- [ ] Verify installation:
  ```bash
  mysql --version
  ```

---

## 📦 Project Setup

### Database Configuration

- [ ] **Step 1**: Open terminal/command prompt
- [ ] **Step 2**: Navigate to project root:
  ```bash
  cd path/to/TryAgro
  ```
- [ ] **Step 3**: Execute database setup script:
  ```bash
  mysql -u root -p < backend/src/main/resources/schema.sql
  ```
  - When prompted: Enter your MySQL root password
- [ ] **Step 4**: Verify database creation:
  ```bash
  mysql -u root -p
  # In MySQL prompt:
  USE agroseva_connect;
  SHOW TABLES;
  # Should show: users, shops, products, feedbacks
  exit
  ```

### Backend Configuration

- [ ] **Step 1**: Open `backend/src/main/resources/application.properties`
- [ ] **Step 2**: Update database credentials if different from defaults:
  ```properties
  spring.datasource.username=root
  spring.datasource.password=your_password
  ```
- [ ] **Step 3**: Save file
- [ ] **Step 4**: Navigate to backend directory:
  ```bash
  cd backend
  ```
- [ ] **Step 5**: Build project:
  ```bash
  mvn clean install
  ```
  - Wait for completion (5-10 minutes on first run)
  - Should see: `BUILD SUCCESS`
- [ ] **Step 6**: Verify no build errors:
  ```bash
  mvn clean verify
  ```

### Frontend Configuration

- [ ] **Step 1**: No database setup needed for frontend
- [ ] **Step 2**: Verify all HTML files exist:
  - [ ] `frontend/index.html`
  - [ ] `frontend/pages/area-selection.html`
  - [ ] `frontend/pages/shop-listing.html`
  - [ ] `frontend/pages/products.html`
  - [ ] `frontend/pages/feedback.html`
  - [ ] `frontend/pages/login.html`
  - [ ] `frontend/pages/shopkeeper-dashboard.html`
  - [ ] `frontend/pages/admin-dashboard.html`

- [ ] **Step 3**: Verify all CSS files exist:
  - [ ] `frontend/css/styles.css`

- [ ] **Step 4**: Verify all JavaScript files exist:
  - [ ] `frontend/js/main.js`
  - [ ] `frontend/js/area-selection.js`
  - [ ] `frontend/js/shop-listing.js`
  - [ ] `frontend/js/products.js`
  - [ ] `frontend/js/feedback.js`
  - [ ] `frontend/js/login.js`
  - [ ] `frontend/js/shopkeeper-dashboard.js`
  - [ ] `frontend/js/admin-dashboard.js`
  - [ ] `frontend/js/api-integration.js`

---

## 🚀 Running the Application

### Terminal 1: Start Backend (Spring Boot)

```bash
# Navigate to backend directory
cd backend

# Run Spring Boot application
mvn spring-boot:run

# Expected output (last line):
# Started AgroSevaApplication in X.XXX seconds
```

**Verification:**
- [ ] Open browser and visit: `http://localhost:8080/api/shops`
- [ ] Should see JSON response like:
  ```json
  {
    "statusCode": 200,
    "message": "success",
    "data": [...],
    "success": true
  }
  ```

### Terminal 2: Start Frontend (HTTP Server)

Choose ONE method:

**Method A: Python (Recommended)**
```bash
# Navigate to frontend directory
cd frontend

# Start Python HTTP server
python -m http.server 5500

# Expected output:
# Serving HTTP on 0.0.0.0 port 5500
```

**Method B: Node.js http-server**
```bash
cd frontend
npm install -g http-server
http-server -p 5500
```

**Method C: VS Code Live Server Extension**
- [ ] Install "Live Server" extension in VS Code
- [ ] Right-click on `frontend/index.html`
- [ ] Select "Open with Live Server"

**Verification:**
- [ ] Open browser and visit: `http://localhost:5500`
- [ ] Should see colorful landing page with animations

---

## 🔍 Testing the Application

### Frontend Testing

- [ ] **Landing Page** (`http://localhost:5500`)
  - [ ] Check animations load smoothly
  - [ ] Colors are vibrant and visible
  - [ ] Navigation buttons work
  
- [ ] **Area Selection** (`/pages/area-selection.html`)
  - [ ] Progress bar updates
  - [ ] Step indicators highlight correctly
  - [ ] Dropdowns populate correctly
  
- [ ] **Shop Listing** (`/pages/shop-listing.html`)
  - [ ] Shop cards display
  - [ ] Filter buttons work
  - [ ] Cards animate on hover
  
- [ ] **Login Page** (`/pages/login.html`)
  - [ ] User type selection works
  - [ ] Form validation works (try empty fields)
  - [ ] Form submission displays message

### Backend Testing (using Postman or curl)

**Test User Registration:**
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Password123",
    "phone": "9876543210",
    "district": "Nashik",
    "role": "FARMER"
  }'
```

**Expected Response:**
```json
{
  "statusCode": 201,
  "message": "User registered successfully",
  "success": true
}
```

**Test Shop Retrieval:**
```bash
curl http://localhost:8080/api/shops
```

**Expected Response:**
```json
{
  "statusCode": 200,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "Prime Agricultural Store",
      "district": "Nashik",
      ...
    }
  ],
  "success": true
}
```

---

## 🐛 Troubleshooting Checklist

### Backend Won't Start

- [ ] **Check Java**: Run `java -version` in terminal
- [ ] **Check Maven**: Run `mvn --version` in terminal
- [ ] **Check Maven Build**: Run `mvn clean install` and look for errors
- [ ] **Clear Maven Cache**: Delete `~/.m2/repository` folder and retry
- [ ] **Check MySQL Running**: Verify MySQL service is running
- [ ] **Check Port 8080**: Ensure no other application uses port 8080
  ```bash
  # Windows
  netstat -ano | findstr :8080
  
  # macOS/Linux
  lsof -i :8080
  ```

### Frontend Won't Load

- [ ] **Check HTTP Server Running**: Verify terminal shows server is running
- [ ] **Check Correct Port**: Ensure using `http://localhost:5500`
- [ ] **Clear Browser Cache**: Press `Ctrl+Shift+Del` and clear cache
- [ ] **Check File Paths**: Open browser console (F12) and look for 404 errors
- [ ] **Check CSS/JS Files**: Verify files exist in correct directories

### Backend-Frontend Connection Issues

- [ ] **Verify Backend Running**: Visit `http://localhost:8080/api/shops` in browser
- [ ] **Check CORS**: Look for CORS errors in browser console
- [ ] **Verify URLs**: Ensure API URLs in JavaScript match backend ports
- [ ] **Check Network Tab**: Open DevTools Network tab and inspect failed requests

### Database Connection Issues

- [ ] **Check MySQL Running**: 
  ```bash
  mysql -u root -p
  ```
- [ ] **Verify Credentials**: Check username/password in `application.properties`
- [ ] **Check Database Exists**:
  ```bash
  mysql -u root -p
  SHOW DATABASES;
  # Should show: agroseva_connect
  ```
- [ ] **Recreate Database**:
  ```bash
  mysql -u root -p < backend/src/main/resources/schema.sql
  ```

---

## 📊 Browser Developer Tools Checks

### Console Errors

- [ ] Open DevTools: Press `F12`
- [ ] Go to "Console" tab
- [ ] Should be NO red error messages (warnings are OK)
- [ ] If errors exist, note them and consult troubleshooting

### Network Requests

- [ ] Open DevTools: Press `F12`
- [ ] Go to "Network" tab
- [ ] Refresh page: Press `Ctrl+R`
- [ ] All requests should return 200 (OK) or 304 (Not Modified)
- [ ] Look for failed requests (red) and investigate

### Application State

- [ ] Open DevTools: Press `F12`
- [ ] Go to "Application" tab → "Local Storage"
- [ ] Verify `userEmail` and `userType` appear after login
- [ ] Check `selectedLocation` appears after area selection

---

## ✨ Performance Verification

- [ ] **Page Load Time**: Should be < 3 seconds
- [ ] **Animations**: Should be smooth without stuttering
- [ ] **Responsiveness**: Click buttons, form should respond immediately
- [ ] **Network Requests**: API calls should complete in < 1 second

---

## 📝 Next Steps After Setup

1. **Explore Codebase**
   - [ ] Read README.md
   - [ ] Review HTML structure in `frontend/pages/`
   - [ ] Review CSS animations in `frontend/css/styles.css`
   - [ ] Review API calls in `frontend/js/api-integration.js`

2. **Make Test Changes**
   - [ ] Change a color in CSS and verify hot reload
   - [ ] Modify HTML text and verify on page
   - [ ] Update a function in JavaScript and test

3. **API Integration**
   - [ ] Update JavaScript files to use real API calls from `api-integration.js`
   - [ ] Test authentication flow (register → login)
   - [ ] Test shop filtering by location

4. **Deployment Preparation**
   - [ ] Review deployment section in README.md
   - [ ] Plan for production environment
   - [ ] Create deployment checklist

---

## 📞 Help & Support

| Issue | Solution |
|-------|----------|
| Java not found | Install JDK 17 from Adoptium |
| Maven not found | Install Maven 3.8.9+ and add to PATH |
| MySQL not found | Install MySQL 8.0+ from official site |
| Port 8080 in use | Change port in application.properties |
| Database connection failed | Check MySQL is running and credentials are correct |
| CORS errors | Ensure backend is running on port 8080 |
| API calls fail | Verify backend is running and CORS is enabled |
| Animations don't work | Clear browser cache (Ctrl+Shift+Del) |

---

## 🎉 Success Indicators

You have successfully set up the application when:

- ✅ Frontend loads at `http://localhost:5500` with colorful animations
- ✅ Backend responds to API calls at `http://localhost:8080/api`
- ✅ Database contains sample data in 4 tables
- ✅ Login page authenticates users successfully
- ✅ Shop listing displays shops from database
- ✅ No errors in browser console
- ✅ All animations render smoothly

---

**Date Created**: 2024  
**Last Updated**: 2024  
**For Version**: 1.0.0