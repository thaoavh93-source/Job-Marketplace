# 🚀 Job Marketplace - Deployment Guide

## 📋 Prerequisites

- Docker & Docker Compose
- Domain name (optional)
- SSL certificate (for production)

## 🐳 Docker Deployment (Recommended)

### 1. Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd job-marketplace

# Make deploy script executable
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

### 2. Manual Deployment

```bash
# Build and start services
docker-compose up --build -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 3. Stop Services

```bash
# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

## 🌐 Production Deployment

### 1. VPS/Cloud Server Setup

#### Option A: DigitalOcean Droplet
1. Create Ubuntu 20.04+ droplet
2. Install Docker & Docker Compose
3. Clone repository
4. Run deployment script

#### Option B: AWS EC2
1. Launch EC2 instance (t3.medium or larger)
2. Install Docker & Docker Compose
3. Configure security groups (ports 80, 443, 22)
4. Deploy application

#### Option C: Google Cloud Platform
1. Create Compute Engine instance
2. Install Docker & Docker Compose
3. Configure firewall rules
4. Deploy application

### 2. Domain Configuration

1. **Update nginx.conf:**
   ```nginx
   server_name your-domain.com www.your-domain.com;
   ```

2. **SSL Certificate:**
   ```bash
   # Using Let's Encrypt
   sudo apt install certbot
   sudo certbot --nginx -d your-domain.com -d www.your-domain.com
   ```

3. **DNS Configuration:**
   - Point A record to your server IP
   - Point CNAME www to your-domain.com

### 3. Environment Configuration

1. **Copy environment file:**
   ```bash
   cp env.example .env
   ```

2. **Update production values:**
   ```env
   DB_HOST=mysql
   DB_PASSWORD=strong_production_password
   GIN_MODE=release
   CORS_ORIGIN=https://your-domain.com
   ```

### 4. Database Backup

```bash
# Create backup
docker-compose exec mysql mysqldump -u jobuser -p job_marketplace > backup.sql

# Restore backup
docker-compose exec -T mysql mysql -u jobuser -p job_marketplace < backup.sql
```

## 🔧 Manual Deployment (Without Docker)

### 1. Backend Deployment

```bash
# Install Go
wget https://golang.org/dl/go1.21.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.21.linux-amd64.tar.gz

# Set environment
export PATH=$PATH:/usr/local/go/bin

# Install dependencies
go mod download

# Build application
go build -o main .

# Run application
./main
```

### 2. Frontend Deployment

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install dependencies
cd frontend
npm install

# Build for production
npm run build

# Serve with nginx
sudo cp -r dist/* /var/www/html/
```

### 3. Database Setup

```bash
# Install MySQL
sudo apt update
sudo apt install mysql-server

# Create database
sudo mysql -e "CREATE DATABASE job_marketplace;"
sudo mysql -e "CREATE USER 'jobuser'@'localhost' IDENTIFIED BY 'password';"
sudo mysql -e "GRANT ALL PRIVILEGES ON job_marketplace.* TO 'jobuser'@'localhost';"
```

## 📊 Monitoring & Maintenance

### 1. Health Checks

```bash
# Check application status
curl http://localhost:9090/api/ping

# Check database connection
docker-compose exec mysql mysql -u jobuser -p -e "SELECT 1;"
```

### 2. Log Management

```bash
# View application logs
docker-compose logs -f app

# View database logs
docker-compose logs -f mysql

# Rotate logs
docker-compose exec app logrotate /etc/logrotate.conf
```

### 3. Performance Monitoring

- Use `htop` to monitor CPU usage
- Use `df -h` to check disk space
- Use `free -h` to check memory usage
- Monitor database performance with MySQL Workbench

## 🔒 Security Considerations

### 1. Firewall Configuration

```bash
# UFW (Ubuntu)
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### 2. SSL/TLS Configuration

- Use Let's Encrypt for free SSL certificates
- Configure HSTS headers
- Use strong cipher suites
- Regular certificate renewal

### 3. Database Security

- Use strong passwords
- Enable SSL for database connections
- Regular security updates
- Limit database user privileges

## 🚨 Troubleshooting

### Common Issues

1. **Port already in use:**
   ```bash
   sudo lsof -i :9090
   sudo kill -9 <PID>
   ```

2. **Database connection failed:**
   - Check MySQL service status
   - Verify credentials
   - Check firewall rules

3. **Frontend not loading:**
   - Check nginx configuration
   - Verify static files are served
   - Check browser console for errors

### Log Analysis

```bash
# Application logs
docker-compose logs app | grep ERROR

# Database logs
docker-compose logs mysql | grep ERROR

# Nginx logs
sudo tail -f /var/log/nginx/error.log
```

## 📈 Scaling

### Horizontal Scaling

1. **Load Balancer:**
   - Use nginx as load balancer
   - Configure multiple app instances
   - Use sticky sessions if needed

2. **Database Scaling:**
   - Read replicas for read operations
   - Connection pooling
   - Database sharding for large datasets

### Vertical Scaling

1. **Increase Resources:**
   - More CPU cores
   - More RAM
   - Faster storage (SSD)

2. **Optimization:**
   - Database indexing
   - Query optimization
   - Caching (Redis)

## 📞 Support

For deployment issues:
1. Check logs first
2. Verify configuration
3. Test with minimal setup
4. Contact support team

---

**Happy Deploying! 🎉**







