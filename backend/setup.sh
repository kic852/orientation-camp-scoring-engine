#!/bin/bash

echo "🚀 和聲揸fit人 Backend Setup"
echo "=============================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose detected"

# Check if we're in the backend directory
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ Please run this script from the backend directory"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file..."
    cp env.example .env
    echo "✅ .env file created. You can edit it if needed."
fi

# Build and start the services
echo "🔨 Building and starting services..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
echo "🔍 Checking service status..."
docker-compose ps

# Test the API
echo "🧪 Testing the API..."
sleep 5

if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ Backend API is running successfully!"
    echo ""
    echo "🌐 Service URLs:"
    echo "   Backend API: http://localhost:3001"
    echo "   Health Check: http://localhost:3001/health"
    echo "   API Docs: http://localhost:3001/api/"
    echo ""
    echo "📊 Database:"
    echo "   PostgreSQL: localhost:5432"
    echo "   Database: hesheng_db"
    echo "   User: postgres"
    echo "   Password: postgres_password"
    echo ""
    echo "🎯 Next steps:"
    echo "   1. Update your frontend to use http://localhost:3001/api"
    echo "   2. Follow the FRONTEND_INTEGRATION.md guide"
    echo "   3. Test the API endpoints"
    echo ""
    echo "🛑 To stop services: docker-compose down"
    echo "🔄 To restart: docker-compose restart"
else
    echo "❌ Backend API is not responding. Check the logs:"
    echo "   docker-compose logs backend"
    exit 1
fi

