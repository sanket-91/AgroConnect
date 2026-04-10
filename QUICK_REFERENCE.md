# AgroSeva Connect - Developer Quick Reference

Fast lookup guide for common development tasks.

## 🚀 Quick Start (5 minutes)

```bash
# Terminal 1: Backend
cd backend
mvn spring-boot:run
# Wait for: Started AgroSevaApplication

# Terminal 2: Frontend
cd frontend
python -m http.server 5500
# Open: http://localhost:5500
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register       Register new user
POST   /api/auth/login          Login user
GET    /api/auth/{id}           Get user by ID
PUT    /api/auth/{id}           Update user
DELETE /api/auth/{id}           Delete user
```

### Shops
```
GET    /api/shops               Get all shops
GET    /api/shops/{id}          Get shop by ID
GET    /api/shops/district/{d}  Get shops by district
GET    /api/shops/verified      Get verified shops
POST   /api/shops               Create shop
PUT    /api/shops/{id}          Update shop
DELETE /api/shops/{id}          Delete shop
```

### Products
```
GET    /api/products            Get all products
GET    /api/products/{id}       Get product by ID
GET    /api/products/search?q=  Search products
GET    /api/products/category/  Get by category
GET    /api/products/shop/{id}  Get shop's products
POST   /api/products            Create product
PUT    /api/products/{id}       Update product
DELETE /api/products/{id}       Delete product
```

### Feedback
```
GET    /api/feedbacks           Get all feedback
GET    /api/feedbacks/{id}      Get feedback by ID
GET    /api/feedbacks/status/   Get by status
POST   /api/feedbacks           Submit feedback
PUT    /api/feedbacks/{id}      Update feedback
DELETE /api/feedbacks/{id}      Delete feedback
```

---

## 📁 File Locations

### Frontend Pages
```
index.html                    → /
area-selection.html          → /pages/area-selection.html
shop-listing.html           → /pages/shop-listing.html
products.html               → /pages/products.html
feedback.html               → /pages/feedback.html
login.html                  → /pages/login.html
shopkeeper-dashboard.html   → /pages/shopkeeper-dashboard.html
admin-dashboard.html        → /pages/admin-dashboard.html
```

### Backend Java
```
Entity Classes              → src/main/java/com/agroseva/entity/
Repository Interfaces      → src/main/java/com/agroseva/repository/
REST Controllers           → src/main/java/com/agroseva/controller/
DTOs                       → src/main/java/com/agroseva/dto/
Configuration              → src/main/java/com/agroseva/config/
```

---

## 🎨 Color Palette

```css
Primary Green:    #10b981 (shade) → #34d399 (light)
Sky Blue:         #38bdf8
Orange:           #fb923c
Yellow:           #fcd34d
Dark Text:        #1f2937
Light Text:       #6b7280
Background:       #f3f4f6
```

## Animation Classes

```html
<!-- Apply to any element -->
<div class="animate-fadeIn">Fade in</div>
<div class="animate-slideInUp">Slide up</div>
<div class="animate-slideInDown">Slide down</div>
<div class="animate-slideInLeft">Slide left</div>
<div class="animate-slideInRight">Slide right</div>
<div class="animate-float">Float effect</div>
<div class="animate-pulse">Pulsing</div>
<div class="animate-bounce">Bounce</div>
<div class="animate-scaleIn">Scale in</div>
```

---

## 💾 Database Sample Queries

### User Registration
```sql
INSERT INTO users (name, email, password, phone, district, role)
VALUES ('John Doe', 'john@example.com', 'hashed_pwd', '9876543210', 'Nashik', 'FARMER');
```

### Get Shops by Location
```sql
SELECT * FROM shops 
WHERE district = 'Nashik' AND taluka = 'Nashik'
ORDER BY rating DESC;
```

### Get Products by Category
```sql
SELECT * FROM products 
WHERE category = 'Seeds' AND shop_id = 1
ORDER BY price ASC;
```

### Get Pending Feedback
```sql
SELECT * FROM feedbacks 
WHERE status = 'PENDING'
ORDER BY created_at DESC;
```

---

## 🧪 Test Data

### Admin
- Email: admin@agroseva.com
- Password: hashed_password_123
- Role: ADMIN

### Shopkeeper
- Email: rajesh@agroseva.com
- Password: hashed_password_456
- Role: SHOPKEEPER

### Farmer
- Email: farmer@agroseva.com
- Password: hashed_password_101
- Role: FARMER

---

## 🐛 Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| Port 8080 in use | Kill process: `lsof -i :8080` then `kill -9 <PID>` |
| CORS errors | Check backend CORS config in AgroSevaApplication.java |
| Database connection failed | Verify MySQL running: `mysql -u root -p` |
| Build fails | Clear cache: `mvn clean install -U` |
| Frontend won't load | Clear browser cache: Ctrl+Shift+Del |
| API returns 404 | Verify endpoint path and HTTP method |

---

## 📝 Code Snippets

### Fetch API Call
```javascript
async function getShops() {
    const response = await fetch('http://localhost:8080/api/shops');
    const data = await response.json();
    return data.data; // Array of shops
}
```

### Update Local Storage
```javascript
localStorage.setItem('selectedLocation', JSON.stringify({
    district: 'Nashik',
    taluka: 'Nashik',
    village: 'Village A'
}));

const location = JSON.parse(localStorage.getItem('selectedLocation'));
```

### Show Toast Notification
```javascript
showToast('Success message', 'success');
showToast('Error message', 'error');
showToast('Info message', 'info');
```

### Create Spring Controller Endpoint
```java
@PostMapping("/example")
public ResponseEntity<ApiResponse<String>> example(@RequestBody MyRequest request) {
    // Your logic here
    return ResponseEntity.ok(ApiResponse.success("Success", data));
}
```

---

## 🔑 Keyboard Shortcuts

### Browser DevTools
- `F12` - Open Developer Tools
- `Ctrl+Shift+C` - Element Inspector
- `Ctrl+Shift+J` - Console
- `Ctrl+Shift+N` - Network Tab
- `Ctrl+Shift+S` - Storage/Cookies

### VS Code
- `Ctrl+K Ctrl+O` - Open Folder
- `Ctrl+F` - Find in File
- `Ctrl+H` - Find and Replace
- `Ctrl+J` - Toggle Terminal
- `Ctrl+Shift+X` - Extensions

### Maven
- `mvn clean` - Delete build artifacts
- `mvn compile` - Compile code
- `mvn test` - Run tests
- `mvn package` - Create JAR
- `mvn install` - Install dependencies

---

## 📞 Help Commands

```bash
# Java help
java -help
java -version

# Maven help
mvn --help
mvn --version
mvn help:describe -Dplugin=org.apache.maven.plugins:maven-compiler-plugin

# MySQL help
mysql --help
mysql -h hostname -u username -p'password' database_name

# Git help
git --help
git log --oneline
git status
```

---

## 🔍 Debugging Tips

### Frontend Debugging
1. Open DevTools: F12
2. Set breakpoints in Sources tab
3. Use console.log() for debugging
4. Check Network tab for API calls
5. Inspect elements for CSS issues

### Backend Debugging
1. Add `@Transactional` for debugging
2. Use `@Slf4j` for logging
3. Check `mvn clean install` output
4. Review MySQL logs: `/var/log/mysql/error.log`
5. Use IDE debugger: Set breakpoint → Right-click Run → Debug

---

## 📦 Dependency Versions

```xml
Java:           17
Spring Boot:    3.2.0
MySQL:          8.0.33
Maven:          3.8.9+
Hibernate:      6.2.x
JWT:            0.12.x
Lombok:         1.18.x
```

---

## 🎯 Git Workflow

```bash
# Clone repository
git clone <repo-url>

# Create feature branch
git checkout -b feature/my-feature

# Make changes and commit
git add .
git commit -m "Add new feature"

# Push to remote
git push origin feature/my-feature

# Create pull request on GitHub
# After review, merge to main
```

---

## 📊 Performance Tips

### Frontend
- Minimize number of API calls
- Cache responses in localStorage
- Use CSS animations instead of JavaScript
- Defer loading non-critical resources
- Compress images

### Backend
- Use database indexes on frequently queried fields
- Implement pagination for large result sets
- Cache responses with appropriate headers
- Use connection pooling for database
- Optimize JPA queries

### Database
- Add indexes: `CREATE INDEX idx_name ON table(column);`
- Archive old records
- Use EXPLAIN to analyze queries
- Monitor slow query log

---

## 🚀 Deployment Checklist

- [ ] No console.log() statements
- [ ] No hardcoded credentials
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] SSL certificate installed
- [ ] Database backup plan established
- [ ] Monitoring and logging setup
- [ ] Error handling implemented
- [ ] API documentation updated
- [ ] User documentation complete

---

## 📚 Documentation Links

- [Spring Boot Docs](https://spring.io/projects/spring-boot)
- [JPA Documentation](https://hibernate.org/)
- [MySQL Docs](https://dev.mysql.com/doc/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [CSS Tricks](https://css-tricks.com/)
- [JavaScript.info](https://javascript.info/)

---

## 💡 Pro Tips

1. **Use VS Code REST Client**: Install extension, create `*.rest` files for API testing
2. **Use Postman**: Import API collection for easy testing
3. **Use Docker**: Containerize for consistent environments
4. **Use Git**: Commit frequently with descriptive messages
5. **Use IDE Debugger**: More efficient than console.log()
6. **Use Browser Cache**: Learn about HTTP caching strategies
7. **Use CDN**: Distribute static files globally
8. **Monitor Logs**: Set up centralized logging

---

**Quick Links:**
- [README.md](README.md) - Full documentation
- [SETUP_CHECKLIST.md](SETUP_CHECKLIST.md) - Detailed setup guide
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) - Production deployment
- [API Integration](frontend/js/api-integration.js) - API helper functions

---

**Version**: 1.0.0  
**Last Updated**: 2024