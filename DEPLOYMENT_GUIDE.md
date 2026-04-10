# AgroSeva Connect - Production Deployment Guide

Complete guide for deploying AgroSeva Connect to production environments.

## 🎯 Pre-Deployment Checklist

### Code Quality
- [ ] All code follows project conventions
- [ ] No console.log() statements in production code
- [ ] No hardcoded credentials
- [ ] All error handling implemented
- [ ] API error responses are user-friendly
- [ ] Password validation meets security requirements

### Testing
- [ ] Frontend functionality tested in Chrome, Firefox, Safari, Edge
- [ ] All API endpoints tested with Postman
- [ ] Login/registration flow tested end-to-end
- [ ] Database queries optimized and tested
- [ ] Performance tested with load testing tool

### Security
- [ ] All inputs validated (frontend and backend)
- [ ] SQL injection protection verified
- [ ] XSS protection enabled
- [ ] CORS properly configured for production domain
- [ ] JWT token expiration set appropriately
- [ ] Password hashing verified (BCrypt with strength 12)
- [ ] HTTPS will be enforced on production server
- [ ] Database backup strategy planned

### Documentation
- [ ] README.md complete and accurate
- [ ] API documentation generated
- [ ] Setup instructions verified
- [ ] Deployment steps documented
- [ ] Known issues documented

---

## 🔐 Security Hardening

### Backend Configuration

Update `backend/src/main/resources/application.properties`:

```properties
# Disable H2 Console in Production
spring.h2.console.enabled=false

# Security Headers
server.servlet.session.cookie.secure=true
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=strict

# CORS Configuration (Production)
cors.allowed-origins=https://yourdomain.com
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.max-age=3600

# JWT Configuration
jwt.expiration=3600000

# Database Connection Pooling
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.max-lifetime=1200000

# Logging (Production)
logging.level.root=WARN
logging.level.com.agroseva=INFO
logging.file.name=logs/agroseva.log
logging.file.max-size=10MB
logging.file.max-history=10
```

### Frontend Configuration

Create `frontend/config.js`:

```javascript
// Production Configuration
const CONFIG = {
    API_BASE_URL: 'https://api.yourdomain.com/api',
    ENVIRONMENT: 'production',
    DEBUG_MODE: false,
    SESSION_TIMEOUT: 3600000, // 1 hour
    MAX_RETRIES: 3,
    RETRY_DELAY: 1000
};

// Override for development
if (window.location.hostname === 'localhost') {
    CONFIG.API_BASE_URL = 'http://localhost:8080/api';
    CONFIG.ENVIRONMENT = 'development';
    CONFIG.DEBUG_MODE = true;
}
```

---

## 📦 Building for Production

### Backend Build

```bash
# Navigate to backend directory
cd backend

# Build production JAR
mvn clean package -DskipTests

# Output: target/agroseva-connect-1.0.0.jar
```

### Frontend Build

```bash
cd frontend

# Minify CSS (using online tools or build tools)
# Minify JavaScript
# Compress images

# Create production bundle:
# - Merge all CSS into single file
# - Merge critical JS into single file
# - Lazy load non-critical resources
```

---

## 🚀 Deployment Options

### Option 1: AWS EC2 + RDS

#### RDS Database Setup
1. Create RDS MySQL instance:
   - Engine: MySQL 8.0
   - Instance: db.t3.micro (free tier)
   - Database name: agroseva_connect
   - Master username: admin
   - Master password: <strong-password>
   - Backup retention: 7 days
   - Multi-AZ: Enabled

2. Security Groups:
   - Allow inbound port 3306 from EC2 security group
   - Restrict to necessary IPs

3. Execute schema:
   ```bash
   mysql -h <RDS-endpoint> -u admin -p < schema.sql
   ```

#### EC2 Instance Setup
1. Launch EC2 instance:
   - AMI: Ubuntu 22.04 LTS
   - Instance type: t3.small
   - Key pair: Create and download
   - Security group: Allow ports 80, 443, 8080

2. Connect via SSH:
   ```bash
   ssh -i "key.pem" ubuntu@ec2-instance-ip
   ```

3. Install prerequisites:
   ```bash
   sudo apt update
   sudo apt install openjdk-17-jdk-headless
   sudo apt install maven
   sudo apt install nginx
   ```

4. Deploy application:
   ```bash
   # Copy JAR file
   scp -i "key.pem" target/agroseva.jar ubuntu@ec2-ip:/home/ubuntu/

   # Run application
   ssh -i "key.pem" ubuntu@ec2-ip
   java -jar agroseva.jar
   ```

5. Configure Nginx as reverse proxy:
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location /api {
           proxy_pass http://localhost:8080;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
       
       location / {
           root /var/www/html/agroseva;
           try_files $uri $uri/ /index.html;
       }
   }
   ```

### Option 2: Google Cloud Platform

1. Create Cloud SQL MySQL instance
2. Deploy JAR to App Engine or Compute Engine
3. Deploy frontend to Cloud Storage + Cloud CDN
4. Configure Cloud Load Balancer

### Option 3: Heroku

```bash
# Install Heroku CLI
brew tap heroku/brew && brew install heroku

# Login to Heroku
heroku login

# Create app
heroku create agroseva-connect

# Add MySQL addon
heroku addons:create jawsdb:kitefin

# Deploy
git push heroku main

# Deploy frontend to Netlify/Vercel
```

### Option 4: Traditional VPS (DigitalOcean, Linode)

```bash
# SSH into VPS
ssh root@your.vps.ip

# Install Java
apt update && apt install openjdk-17-jdk-headless

# Install MySQL
apt install mysql-server

# Install Nginx
apt install nginx

# Upload JAR and run
scp application.jar root@vps:/opt/
ssh root@vps
java -jar /opt/application.jar &
```

---

## 🔒 HTTPS Setup

### Using Let's Encrypt (Free SSL)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renew
sudo certbot renew --dry-run
```

### Update Nginx Configuration

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    # ... rest of configuration
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## 📊 Monitoring & Logging

### Application Logs

```bash
# Backend logs
tail -f logs/agroseva.log

# System logs
journalctl -u agroseva -f
```

### Performance Monitoring

Install and configure:
- **Prometheus**: Metrics collection
- **Grafana**: Visualization
- **ELK Stack**: Centralized logging

Example Prometheus configuration:

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'agroseva'
    static_configs:
      - targets: ['localhost:8080']
```

### Error Tracking

Set up error monitoring:
- **Sentry**: Real-time error tracking
- **New Relic**: Application monitoring
- **DataDog**: Infrastructure monitoring

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-java@v2
        with:
          java-version: '17'
      - run: mvn clean test
  
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-java@v2
        with:
          java-version: '17'
      - run: mvn clean package -DskipTests
      - name: Build Docker image
        run: docker build -t agroseva:latest .
      - name: Push to registry
        run: docker push registry.example.com/agroseva:latest
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to production
        run: |
          ssh user@production-server
          docker pull registry.example.com/agroseva:latest
          docker-compose up -d
```

---

## 📈 Scaling Strategies

### Horizontal Scaling

1. **Load Balancer**: Distribute traffic
   ```
   User → Load Balancer → Server 1
                       → Server 2
                       → Server 3
   ```

2. **Database Replication**: Master-Slave setup
3. **Caching Layer**: Redis for frequently accessed data
4. **CDN**: Serve static files globally

### Vertical Scaling

- Increase server RAM
- Use faster CPU
- Upgrade database instance

### Database Optimization

```sql
-- Add indexes for frequently queried columns
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_shop_district ON shops(district);
CREATE INDEX idx_product_shop ON products(shop_id);
CREATE INDEX idx_feedback_status ON feedbacks(status);

-- Archive old data
ARCHIVE TABLE feedbacks_2023;
```

---

## 🔄 Backup & Recovery

### Database Backup Strategy

```bash
# Daily automated backup
0 2 * * * mysqldump -u admin -p'password' agroseva_connect | gzip > /backups/db_$(date +\%Y\%m\%d).sql.gz

# Monthly backup to cloud storage
0 3 1 * * gsutil cp /backups/db_$(date +\%Y\%m\%d).sql.gz gs://your-bucket/
```

### Application Code Backup

- Use version control (Git)
- Automated GitHub backups
- Deploy from GitHub tags

### Recovery Procedures

```bash
# Restore database from backup
gunzip < backup.sql.gz | mysql -u admin -p'password' agroseva_connect

# Rollback application
git revert <commit-hash>
mvn clean package
java -jar application.jar
```

---

## 🧪 Post-Deployment Testing

### Smoke Testing

```bash
# Health check
curl https://yourdomain.com/api/health

# API endpoints
curl https://yourdomain.com/api/shops
curl https://yourdomain.com/api/products

# Frontend load
curl https://yourdomain.com
```

### Load Testing

Using Apache JMeter:
```bash
jmeter -n -t test_plan.jmx -l results.jtl
```

### Security Testing

```bash
# SSL/TLS check
testssl.sh --full https://yourdomain.com

# OWASP check
zaproxy -cmd -quickurl https://yourdomain.com
```

---

## 📞 Monitoring Checklist

### Daily Checks
- [ ] Application is running
- [ ] No critical errors in logs
- [ ] API response time acceptable
- [ ] Database connectivity working
- [ ] Backup completed successfully

### Weekly Checks
- [ ] Review error logs for patterns
- [ ] Check server resource usage
- [ ] Verify SSL certificate validity
- [ ] Test backup restoration

### Monthly Checks
- [ ] Security audit
- [ ] Performance analysis
- [ ] Database optimization
- [ ] Update dependencies

---

## 🆘 Incident Response

### Application Down

1. Check logs: `tail -f logs/agroseva.log`
2. Verify database connectivity
3. Check server resources (CPU, RAM, disk)
4. Restart application
5. Monitor for 30 minutes
6. If issue persists, rollback to previous version

### Slow Performance

1. Check database query performance
2. Monitor server load
3. Check for network issues
4. Review recent code changes
5. Scale up if under load

### Security Breach

1. Immediately take application offline
2. Preserve logs for forensics
3. Review database for unauthorized access
4. Reset all user passwords
5. Deploy patched version
6. Notify affected users

---

## 📚 Resources

- [Spring Boot Production Deployment](https://spring.io/guides/gs/spring-boot/)
- [AWS Deployment Best Practices](https://docs.aws.amazon.com/)
- [OWASP Security Checklist](https://owasp.org/)
- [MySQL Performance Tuning](https://dev.mysql.com/)
- [Nginx Documentation](https://nginx.org/)

---

**Last Updated**: 2024  
**Version**: 1.0.0  
**Maintainer**: AgroSeva Team