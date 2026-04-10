# AgroSeva Connect - Agricultural Marketplace Platform

## 🌾 Overview

**AgroSeva Connect** is a vibrant, animated agricultural marketplace web application designed to connect farmers with suppliers and retailers. It provides a delightful user experience with a premium, startup-like feel featuring smooth animations, modern UI design, and comprehensive functionality.

**Design Philosophy:** "Wah! This is beautiful, smooth, and enjoyable to use"

### Key Features
- 🎨 **Vibrant UI** with animated elements and smooth transitions
- 📍 **Location-Based Discovery** - Find shops and products by district, taluka, and village
- 🏪 **Shop Listings** with rating, verification status, and detailed information
- 📦 **Product Catalog** with grid/table views, search, and filtering
- 📊 **Admin Dashboard** for platform management and analytics
- 👨‍🌾 **Shopkeeper Dashboard** for inventory and sales tracking
- 💬 **Feedback System** for complaints and suggestions
- 🔐 **Secure Authentication** with role-based access (Admin, Shopkeeper, Farmer)

---

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with animations, gradients, flexbox, and grid
- **JavaScript (ES6+)** - Vanilla JS for interactivity and state management
- **Animations** - 15+ custom CSS keyframe animations with smooth transitions

### Backend
- **Java 17** - Modern Java version with latest features
- **Spring Boot 3.2.0** - Rapid application development
- **Spring Data JPA** - ORM with Hibernate for database operations
- **Spring Security** - User authentication and password encryption
- **MySQL 8.0** - Relational database

### Build & Dependencies
- **Maven 3.8.9+** - Build automation and dependency management
- **Lombok** - Reduce boilerplate code
- **JWT (JJWT)** - Token-based authentication (ready for implementation)

### Version Details
```
Java: 17
Spring Boot: 3.2.0
Maven: 3.8.9 or latest
MySQL: 8.0+
```

---

## 📁 Project Structure

```
TryAgro/
├── frontend/
│   ├── css/
│   │   └── styles.css                 # 650+ lines of animations and styling
│   ├── js/
│   │   ├── main.js                    # Global utilities and animations
│   │   ├── area-selection.js          # Location wizard logic
│   │   ├── shop-listing.js            # Shop rendering and filtering
│   │   ├── products.js                # Product catalog and search
│   │   ├── feedback.js                # Form validation and submission
│   │   ├── login.js                   # Authentication logic
│   │   ├── shopkeeper-dashboard.js    # Shopkeeper panel
│   │   └── admin-dashboard.js         # Admin analytics
│   ├── pages/
│   │   ├── index.html                 # Landing page with hero section
│   │   ├── area-selection.html        # 3-step location wizard
│   │   ├── shop-listing.html          # Filterable shop cards
│   │   ├── products.html              # Product grid and table view
│   │   ├── feedback.html              # Feedback form
│   │   ├── login.html                 # Dual-role authentication
│   │   ├── shopkeeper-dashboard.html  # Shopkeeper stats and products
│   │   └── admin-dashboard.html       # Admin overview and management
│   └── index.html                     # Frontend entry point
└── backend/
    ├── pom.xml                        # Maven configuration and dependencies
    ├── src/main/
    │   ├── java/com/agroseva/
    │   │   ├── AgroSevaApplication.java
    │   │   ├── config/
    │   │   │   └── SecurityConfig.java    # Password encoder bean
    │   │   ├── entity/
    │   │   │   ├── User.java
    │   │   │   ├── Shop.java
    │   │   │   ├── Product.java
    │   │   │   └── Feedback.java
    │   │   ├── repository/
    │   │   │   ├── UserRepository.java
    │   │   │   ├── ShopRepository.java
    │   │   │   ├── ProductRepository.java
    │   │   │   └── FeedbackRepository.java
    │   │   ├── controller/
    │   │   │   ├── UserController.java    # Auth endpoints
    │   │   │   ├── ShopController.java    # Shop CRUD
    │   │   │   ├── ProductController.java # Product management
    │   │   │   └── FeedbackController.java # Feedback handling
    │   │   └── dto/
    │   │       ├── ApiResponse.java       # Generic response wrapper
    │   │       └── UserDTO.java           # User DTOs
    │   └── resources/
    │       ├── application.properties     # Database and JWT configuration
    │       └── schema.sql                 # Database initialization script
    └── README.md                      # This file
```

---

## 🚀 Getting Started

### Prerequisites
1. **Java Development Kit (JDK) 17** or higher
   - Download from [Oracle JDK](https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html) or [OpenJDK](https://adoptium.net/)
   - Verify: `java -version`

2. **MySQL 8.0** or higher
   - Download from [MySQL](https://dev.mysql.com/downloads/mysql/)
   - Start MySQL service
   - Verify: `mysql --version`

3. **Maven 3.8.9** or higher
   - Download from [Maven](https://maven.apache.org/download.cgi)
   - Verify: `mvn --version`

### Step 1: Database Setup

1. **Create Database and Tables**
   ```bash
   mysql -u root -p < backend/src/main/resources/schema.sql
   ```
   - When prompted, enter your MySQL root password
   - This creates the `agroseva_connect` database with 4 tables

2. **Verify Database Creation**
   ```bash
   mysql -u root -p
   # In MySQL prompt:
   USE agroseva_connect;
   SHOW TABLES;
   ```

### Step 2: Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Update Database Configuration** (if needed)
   - Open `src/main/resources/application.properties`
   - Update MySQL credentials if different:
     ```properties
     spring.datasource.username=root
     spring.datasource.password=your_mysql_password
     spring.datasource.url=jdbc:mysql://localhost:3306/agroseva_connect
     ```

3. **Build Project**
   ```bash
   mvn clean install
   ```
   - First build may take 3-5 minutes (downloading dependencies)
   - Verify: `BUILD SUCCESS` message

4. **Run Spring Boot Application**
   ```bash
   mvn spring-boot:run
   ```
   - Wait for message: `Started AgroSevaApplication`
   - Backend runs on: **http://localhost:8080**

### Step 3: Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Start HTTP Server** (choose one method)
   
   **Option A: Using Python (recommended)**
   ```bash
   python -m http.server 5500
   ```
   
   **Option B: Using Node.js (http-server)**
   ```bash
   npm install -g http-server
   http-server -p 5500
   ```
   
   **Option C: Using VS Code Live Server Extension**
   - Install "Live Server" extension
   - Right-click on `index.html`
   - Select "Open with Live Server"

3. **Open Application**
   - Navigate to: **http://localhost:5500**
   - Should see colorful landing page with animations

---

## 📚 API Documentation

### Base URL
```
http://localhost:8080/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "phone": "9876543210",
  "district": "Nashik",
  "role": "FARMER"
}

Response (201 Created):
{
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "email": "john@example.com",
    "name": "John Doe"
  },
  "success": true
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123",
  "userType": "FARMER"
}

Response (200 OK):
{
  "statusCode": 200,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "userId": 1,
    "email": "john@example.com"
  },
  "success": true
}
```

### Shop Endpoints

#### Get All Shops
```http
GET /api/shops
```

#### Get Shops by Location
```http
GET /api/shops/district/{district}
GET /api/shops/district/{district}/taluka/{taluka}

Example: /api/shops/district/Nashik/taluka/Nashik
```

#### Get Verified Shops Only
```http
GET /api/shops/verified
```

#### Create Shop (Admin/Shopkeeper)
```http
POST /api/shops
Content-Type: application/json

{
  "ownerId": 1,
  "name": "Fresh Farm Supplies",
  "location": "Main Market",
  "phone": "9876543210",
  "district": "Nashik",
  "rating": 4.5
}
```

### Product Endpoints

#### Get All Products
```http
GET /api/products
```

#### Search Products
```http
GET /api/products/search?query=seeds
```

#### Get Products by Shop
```http
GET /api/products/shop/{shopId}
```

#### Get Products by Category
```http
GET /api/products/category/Seeds
```

### Feedback Endpoints

#### Submit Feedback
```http
POST /api/feedbacks
Content-Type: application/json

{
  "name": "Rajesh Kumar",
  "email": "rajesh@example.com",
  "phone": "9876543210",
  "district": "Nashik",
  "feedbackType": "SUGGESTION",
  "subject": "Add delivery service",
  "message": "Please add home delivery option"
}
```

#### Get Feedback by Status
```http
GET /api/feedbacks/status/PENDING
GET /api/feedbacks/status/UNDER_REVIEW
GET /api/feedbacks/status/RESOLVED
```

---

## 🎨 Design Features

### Color Palette
```
Primary Green:     #10b981 → #34d399 (Emerald to Lime)
Secondary Blue:    #38bdf8 (Sky Blue)
Accent Orange:     #fb923c
Accent Yellow:     #fcd34d
Dark Text:         #1f2937
Gray Text:         #6b7280
```

### Animations Included
1. **fadeIn** - Smooth opacity transition
2. **slideInUp/Down/Left/Right** - Directional slide animations
3. **float** - Gentle floating motion
4. **pulse** - Pulsing opacity effect
5. **glow** - Glowing shadow effect
6. **scaleIn** - Scale entrance animation
7. **bounce** - Bouncy entrance
8. **shimmer** - Loading shimmer effect
9. **countUp** - Animated number transitions
10. Plus 5+ more custom animations

### Responsive Design
- **Mobile:** 480px and below
- **Tablet:** 768px and below
- **Desktop:** 1024px and above
- **Large Desktop:** 1440px and above

---

## 🔐 Security Features

- **Password Encryption:** BCrypt hashing with strength 12
- **CORS Enabled:** Cross-Origin Resource Sharing configured
- **Input Validation:** Client-side and server-side validation
- **JWT Ready:** Token-based authentication framework in place
- **Role-Based Access:** Admin, Shopkeeper, Farmer roles with different permissions

---

## 📋 User Workflows

### 1. New Farmer Registration
1. Land on `/index.html` (landing page)
2. Click "Get Started"
3. Register account on login page
4. Complete area selection (3-step wizard)
5. Browse shops by location
6. View products and provide feedback

### 2. Shopkeeper Management
1. Register as Shopkeeper
2. Access Shopkeeper Dashboard
3. View inventory and sales statistics
4. Add/update products
5. Monitor ratings and reviews

### 3. Admin Operations
1. Login as Admin
2. Access Admin Dashboard
3. View platform statistics
4. Manage users, shops, and complaints
5. Monitor feedback and resolve issues

---

## 🧪 Testing Endpoints

### Using Postman
1. Download [Postman](https://www.postman.com/downloads/)
2. Import API collection or create requests manually
3. Base URL: `http://localhost:8080/api`

### Sample Test Credentials
```
Admin Email: admin@agroseva.com
Admin Password: hashed_password_123

Shopkeeper Email: rajesh@agroseva.com
Farmer Email: farmer@agroseva.com
```

---

## 🐛 Troubleshooting

### Issue: "Connection refused" when connecting to MySQL
**Solution:** 
- Ensure MySQL service is running
- Check credentials in `application.properties`
- Verify database was created: `mysql -u root -p agroseva_connect`

### Issue: "Port 8080 already in use"
**Solution:**
```bash
# Find process using port 8080
netstat -ano | findstr :8080
# Kill process (Windows)
taskkill /PID <PID> /F
```

### Issue: Frontend can't connect to backend
**Solution:**
- Ensure backend is running on `http://localhost:8080`
- Check CORS configuration in `AgroSevaApplication.java`
- Verify network connectivity between frontend and backend ports

### Issue: "Maven: Could not find artifact"
**Solution:**
```bash
mvn clean install -U
# -U flag forces update of dependencies
```

---

## 📈 Performance Optimization

### Frontend
- Minimal bundle size with vanilla JS
- CSS animations use GPU acceleration
- Lazy loading images with Intersection Observer
- localStorage caching for user data

### Backend
- Database indexes on frequently queried fields
- Query optimization with JPA named queries
- CORS caching headers enabled
- Connection pooling configured

---

## 🚀 Deployment

### Frontend Deployment
1. **Netlify/Vercel:** Push to GitHub, connect repository
2. **GitHub Pages:** Push to gh-pages branch
3. **Traditional Hosting:** Upload files via FTP/SFTP

### Backend Deployment
1. **Build WAR file:** `mvn clean package`
2. **Deploy to Tomcat:** Copy WAR to `tomcat/webapps`
3. **Cloud Services:**
   - AWS EC2 + RDS
   - Google Cloud App Engine
   - Heroku
   - Azure App Service

### Environment Variables for Production
```properties
spring.datasource.url=your_production_database_url
spring.datasource.username=production_user
spring.datasource.password=production_password
spring.jpa.hibernate.ddl-auto=validate
jwt.secret=your_secure_jwt_secret
jwt.expiration=86400000
```

---

## 📝 Future Enhancements

1. **JWT Token Implementation** - Full token generation and validation
2. **Email Notifications** - Send confirmations and alerts
3. **Payment Gateway** - Integrate Razorpay/PayPal for transactions
4. **Real-time Notifications** - WebSocket integration for live updates
5. **Advanced Analytics** - Charts and graphs for admin dashboard
6. **Mobile App** - React Native/Flutter version
7. **Machine Learning** - Price prediction and recommendation engine
8. **Multi-language Support** - Hindi, Marathi language options

---

## 👥 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit pull request

---

## 📄 License

This project is open source and available under the MIT License.

---

## 📞 Support

For issues and questions:
- Create GitHub Issue for bug reports
- Email: support@agroseva.com
- Documentation: See inline code comments
- Video Tutorials: Coming soon

---

## 🎉 Acknowledgments

- Designed for Indian farmers and agricultural community
- Built with vanilla technologies for maximum compatibility
- Inspired by modern startup UI/UX principles
- Color palette optimized for eye comfort and vibrance

---

**Happy Farming! 🌾**

**Last Updated:** 2024  
**Version:** 1.0.0