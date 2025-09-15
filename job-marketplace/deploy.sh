#!/bin/bash

# Job Marketplace Deployment Script
echo "🚀 Starting deployment of Job Marketplace..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Stop existing containers
print_status "Stopping existing containers..."
docker-compose down

# Remove old images (optional)
read -p "Do you want to remove old images? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Removing old images..."
    docker-compose down --rmi all
fi

# Build and start services
print_status "Building and starting services..."
docker-compose up --build -d

# Wait for services to be ready
print_status "Waiting for services to be ready..."
sleep 30

# Check if services are running
if docker-compose ps | grep -q "Up"; then
    print_status "✅ Deployment successful!"
    print_status "🌐 Frontend: http://localhost:4200"
    print_status "🔧 Backend API: http://localhost:9090"
    print_status "📚 API Documentation: http://localhost:9090/swagger/index.html"
    print_status "🗄️  Database: localhost:3306"
else
    print_error "❌ Deployment failed. Check logs with: docker-compose logs"
    exit 1
fi

# Show logs
print_status "Showing recent logs..."
docker-compose logs --tail=50

print_status "🎉 Deployment completed successfully!"
print_warning "Don't forget to:"
print_warning "1. Configure your domain name in nginx.conf"
print_warning "2. Set up SSL certificates"
print_warning "3. Update environment variables for production"
print_warning "4. Set up database backups"

