# 🔧 Command Reference - AgroSeva Connect Setup

## 🖥️ System Requirements
- Windows 10/11
- Java 24 installed
- Maven installed (or auto-installed via scripts)
- Git (optional)
- Browser (Chrome/Firefox/Edge)

---

## 📂 Project Location
```
C:\Users\ASUS\Desktop\TryAgro\
```

---

## ▶️ Starting the Application

### Terminal 1: Start Backend (Spring Boot)
```powershell
# Navigate to backend directory
cd C:\Users\ASUS\Desktop\TryAgro\backend

# Set Maven environment
$env:MAVEN_HOME = "C:\Users\ASUS\.maven\maven-3.9.12(1)"
$env:PATH = "$env:MAVEN_HOME\bin;$env:PATH"

# Run Spring Boot application
mvn spring-boot:run

# Backend will start on: http://localhost:8080
```

### Terminal 2: Start Frontend (Live Server)
```powershell
# Option 1: Using VS Code Live Server Extension
# In VS Code:
# - Right-click 'frontend' folder
# - Select "Open with Live Server"
# Frontend will open on: http://localhost:5500

# Option 2: Using Python (if installed)
cd C:\Users\ASUS\Desktop\TryAgro\frontend
python -m http.server 5500

# Option 3: Using Node.js (if installed)
cd C:\Users\ASUS\Desktop\TryAgro\frontend
npx http-server -p 5500
```

---

## 🌐 Access URLs

### Login/Registration
```
http://localhost:5500/frontend/pages/login.html
```

### Shop Management (After Login)
```
http://localhost:5500/frontend/pages/my-shops.html
```

### Area Selection (For Farmers)
```
http://localhost:5500/frontend/pages/area-selection.html
```

### Shopkeeper Dashboard
```
http://localhost:5500/frontend/pages/shopkeeper-dashboard.html
```

### Admin Dashboard
```
http://localhost:5500/frontend/pages/admin-dashboard.html
```

### Home Page
```
http://localhost:5500/frontend/index.html
```

---

## 🔨 Build Commands

### Clean Build
```powershell
cd C:\Users\ASUS\Desktop\TryAgro\backend
mvn clean install
```

### Run Tests
```powershell
cd C:\Users\ASUS\Desktop\TryAgro\backend
mvn test
```

### Generate JAR (For Deployment)
```powershell
cd C:\Users\ASUS\Desktop\TryAgro\backend
mvn clean package
# JAR file: target/agroseva-connect-1.0.0.jar

# Run JAR
java -jar target/agroseva-connect-1.0.0.jar
```

### Skip Tests During Build
```powershell
mvn clean install -DskipTests
```

---

## 🗄️ Database Commands

### Check Database Connection
```bash
# MySQL (if using MySQL locally)
mysql -u root -p
USE agroseva;
SELECT * FROM users;
SHOW TABLES;
```

### View SQL Schema
```
File: backend/src/main/resources/schema.sql
```

---

## 📋 Project Structure

```
TryAgro/
├── backend/
│   ├── pom.xml (Maven configuration)
│   ├── src/
│   │   ├── main/java/com/agroseva/
│   │   │   ├── AgroSevaApplication.java (Main class)
│   │   │   ├── controller/
│   │   │   │   ├── UserController.java
│   │   │   │   ├── ShopController.java
│   │   │   │   ├── ProductController.java
│   │   │   │   └── FeedbackController.java
│   │   │   ├── entity/
│   │   │   │   ├── User.java
│   │   │   │   ├── Shop.java
│   │   │   │   ├── Product.java
│   │   │   │   ├── Feedback.java
│   │   │   │   └── FeedbackStatus.java
│   │   │   ├── repository/
│   │   │   ├── config/
│   │   │   │   └── SecurityConfig.java
│   │   │   └── dto/
│   │   │       ├── ApiResponse.java
│   │   │       └── UserDTO.java
│   │   └── resources/
│   │       ├── application.properties (Database config)
│   │       └── schema.sql (Database schema)
│   └── target/ (Build output)
│
├── frontend/
│   ├── index.html (Home page)
│   ├── css/
│   │   └── styles.css (Styling)
│   ├── js/
│   │   ├── main.js
│   │   ├── login.js (Registration & Login logic)
│   │   ├── shop-management.js (Shop CRUD)
│   │   ├── api-integration.js
│   │   ├── shopkeeper-dashboard.js
│   │   └── ...
│   └── pages/
│       ├── login.html (Registration & Login)
│       ├── my-shops.html (Shop Management)
│       ├── shopkeeper-dashboard.html
│       ├── admin-dashboard.html
│       ├── area-selection.html
│       ├── products.html
│       ├── shop-listing.html
│       └── feedback.html
│
└── Documentation Files
    ├── README.md
    ├── IMPLEMENTATION_SUMMARY.md
    ├── QUICK_START_REGISTRATION.md
    ├── REGISTRATION_SHOP_GUIDE.md
    ├── VERIFICATION_CHECKLIST.md
    └── This file...
```

---

## 🔧 Configuration Files

### Backend Configuration
File: `backend/src/main/resources/application.properties`
```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/agroseva
spring.datasource.username=root
spring.datasource.password=password

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# Server Configuration
server.port=8080
server.servlet.context-path=/

# Application Name
spring.application.name=AgroSeva Connect
```

### Frontend API Configuration
File: `frontend/js/shop-management.js` (Line 2)
```javascript
const API_BASE_URL = 'http://localhost:8080';
```

---

## 🧪 Testing API Endpoints with cURL

### Register User
```powershell
curl -X POST http://localhost:8080/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "9876543210",
    "district": "Pune",
    "role": "SHOPKEEPER"
  }'
```

### Login User
```powershell
curl -X POST http://localhost:8080/auth/login `
  -H "Content-Type: application/json" `
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Add Shop
```powershell
curl -X POST http://localhost:8080/shops `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer <your-token>" `
  -d '{
    "name": "My Shop",
    "location": "Pune",
    "phone": "9876543210",
    "description": "My agricultural shop",
    "ownerId": 1
  }'
```

### Get All Shops
```powershell
curl http://localhost:8080/shops
```

### Get Shop by ID
```powershell
curl http://localhost:8080/shops/1
```

### Update Shop
```powershell
curl -X PUT http://localhost:8080/shops/1 `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer <your-token>" `
  -d '{
    "name": "Updated Shop Name",
    "location": "New Location"
  }'
```

### Delete Shop
```powershell
curl -X DELETE http://localhost:8080/shops/1 `
  -H "Authorization: Bearer <your-token>"
```

---

## 🐛 Troubleshooting Commands

### Check if Backend is Running
```powershell
# Test connection to backend
$response = Invoke-WebRequest -Uri "http://localhost:8080" -ErrorAction SilentlyContinue
if ($response) { "Backend is running" } else { "Backend not responding" }
```

### Check if Frontend is Running
```powershell
# Test connection to frontend
$response = Invoke-WebRequest -Uri "http://localhost:5500" -ErrorAction SilentlyContinue
if ($response) { "Frontend is running" } else { "Frontend not responding" }
```

### View Backend Logs
```powershell
# Logs appear in the terminal running Maven
# Check for "Started AgroSevaApplication" message

# To save logs to file:
# Run: mvn spring-boot:run > app.log 2>&1
```

### Clear Browser Cache
```
Ctrl + Shift + Delete (Open Developer Tools)
- Application → Local Storage → Clear All
- Then refresh page
```

### Test Database Connection
```
Check application.properties for correct credentials
Default:
- Host: localhost:3306
- Database: agroseva
- User: root
- Password: (depends on your setup)
```

---

## 📱 Browser Developer Tools

### Open Developer Console
```
F12 (Chrome, Firefox, Edge)
Or: Ctrl + Shift + I
```

### Check Console for Errors
```
Console tab → Look for red error messages
```

### Check Network Requests
```
Network tab → Look at API calls to http://localhost:8080
```

### Check Application/Storage
```
Application tab → Local Storage → Review saved data
```

---

## 🚀 Deployment

### Create Executable JAR
```powershell
cd C:\Users\ASUS\Desktop\TryAgro\backend
mvn clean package

# JAR file created at:
# target/agroseva-connect-1.0.0.jar
```

### Run JAR File
```powershell
# Navigate to JAR location
cd C:\Users\ASUS\Desktop\TryAgro\backend\target

# Run it
java -jar agroseva-connect-1.0.0.jar
```

### Deploy Frontend
```
1. Copy entire 'frontend' folder
2. Upload to web hosting (Netlify, Vercel, GitHub Pages, etc.)
3. Update API_BASE_URL to production backend URL
```

---

## 📚 Useful Resources

- **Spring Boot Docs**: https://spring.io/projects/spring-boot
- **Maven Guide**: https://maven.apache.org/
- **Java 24 Features**: https://openjdk.org/projects/jdk/24/
- **REST API Best Practices**: https://restfulapi.net/
- **JavaScript Fetch API**: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API

---

## ✅ Quick Checklist Before Starting

- [ ] Backend directory accessible: `C:\Users\ASUS\Desktop\TryAgro\backend`
- [ ] Frontend directory accessible: `C:\Users\ASUS\Desktop\TryAgro\frontend`
- [ ] Java 24 installed: `java -version`
- [ ] Maven working: `mvn --version`
- [ ] MySQL/Database ready (if applicable)
- [ ] Port 8080 not in use (Backend)
- [ ] Port 5500 not in use (Frontend)
- [ ] Browser console clear
- [ ] Local Storage cleared

---

## 🎯 Next Steps

1. Start Backend: `mvn spring-boot:run`
2. Start Frontend: Live Server
3. Open: `http://localhost:5500/frontend/pages/login.html`
4. Register as Shopkeeper
5. Login and test Shop Management
6. Register as Farmer and test Farmer features

**Happy Coding! 🚀**
