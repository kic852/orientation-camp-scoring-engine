#!/bin/bash

echo "🚀 和聲揸fit人 Backend Quick Start"
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL client not found. You'll need to install it or use Docker."
    echo "   For Docker setup, run: docker-compose up -d"
    echo ""
    echo "   For manual setup, please install PostgreSQL and create a database."
    echo "   Then copy env.example to .env and update the database credentials."
    echo ""
    read -p "Continue with manual setup? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "✅ PostgreSQL client detected"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit .env file with your database credentials before continuing."
    echo ""
    read -p "Press Enter after updating .env file..."
fi

# Check if database exists and is accessible
if command -v psql &> /dev/null; then
    echo "🔍 Checking database connection..."
    source .env
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT 1;" &> /dev/null; then
        echo "✅ Database connection successful"
    else
        echo "❌ Database connection failed. Please check your .env file and ensure PostgreSQL is running."
        echo ""
        echo "To create the database manually:"
        echo "  createdb -U $DB_USER $DB_NAME"
        echo ""
        read -p "Press Enter after fixing database connection..."
    fi
fi

# Run database migration
echo "🗄️  Running database migration..."
npm run db:migrate

if [ $? -eq 0 ]; then
    echo "✅ Database migration completed"
else
    echo "❌ Database migration failed"
    exit 1
fi

# Start the application
echo "🎯 Starting the backend service..."
echo "   The service will be available at: http://localhost:${PORT:-3001}"
echo "   Health check: http://localhost:${PORT:-3001}/health"
echo "   API docs: http://localhost:${PORT:-3001}/api/"
echo ""
echo "Press Ctrl+C to stop the service"
echo ""

npm run dev

