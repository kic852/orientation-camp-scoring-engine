# 和聲揸fit人 Backend Service

This is the backend service for the "和聲揸fit人" scorekeeping web application. It provides a RESTful API that connects to a PostgreSQL database to manage game scores, flag occupations, and application settings.

## Features

- **Game Marks Management**: Track and update scores for 24 groups
- **Flag Status Tracking**: Monitor which groups occupy flag venues
- **Settings Management**: Configure game points, venue points, and skill card prices
- **Activity Logging**: Real-time logging of all game activities
- **Admin Functions**: Database reset, health checks, and statistics
- **Security**: Rate limiting, CORS, and security headers

## Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn
- **OR** Docker and Docker Compose (recommended for easy setup)

## Quick Start (Recommended)

### Option 1: Docker Setup (Easiest)

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Run the setup script:**
   - **Linux/Mac**: `./setup.sh`
   - **Windows**: `setup.bat`

   This will automatically:
   - Check Docker installation
   - Create environment file
   - Build and start services
   - Run database migration
   - Test the API

3. **Access your services:**
   - Backend API: http://localhost:3001
   - Health Check: http://localhost:3001/health
   - Database: localhost:5432

### Option 2: Manual Docker Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Start services:**
   ```bash
   docker-compose up --build -d
   ```

3. **Check status:**
   ```bash
   docker-compose ps
   ```

## Manual Installation

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Set up Environment Variables

```bash
cp env.example .env
```

Edit `.env` with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=WS-Activity
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3001
NODE_ENV=development
```

### 3. Set up PostgreSQL Database

```bash
# Create database
createdb WS-Activity

# Or using psql
psql -U postgres
CREATE DATABASE "WS-Activity";
\q
```

### 4. Run Database Migration and Initialization

```bash
# Run database migration
npm run db:migrate

# Initialize database with default data (Flag Venues, Games, Skill Cards, and 24 Groups)
npm run db:init
```

### 5. Start the Application

```bash
# Development Mode
npm run dev

# Production Mode
npm run build
npm start
```

## API Endpoints

### Marks Management
- `GET /api/marks` - Get all group marks
- `GET /api/marks/:groupName` - Get marks for specific group
- `POST /api/marks/update` - Update marks for one or more groups

### Settings
- `GET /api/settings` - Get application settings
- `PUT /api/settings` - Update application settings

### Activity Logs
- `GET /api/logs?limit=50` - Get activity logs

### Admin
- `GET /api/admin/health` - Health check
- `POST /api/admin/reset` - Reset database
- `GET /api/admin/stats` - Get statistics

### Health Check
- `GET /health` - Service health status

## Database Schema

The application uses the following PostgreSQL tables:

- **game_marks**: Stores scores for each of the 24 groups
- **flag_status**: Tracks which group occupies each flag venue
- **activity_logs**: Records all game activities and changes
- **settings**: Stores configurable application settings

## Frontend Integration

The frontend application expects these API endpoints to replace the mock database. Update the frontend to make HTTP requests to these endpoints instead of using the `MockDB` class.

### Example Frontend Integration

Replace the mock database calls with API calls:

```typescript
// Instead of: db.getAllMarks()
const response = await fetch('/api/marks');
const marks = await response.json();

// Instead of: db.updateGameMarks(group, change, reason)
const response = await fetch('/api/marks/update', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    updates: [{
      groupName: group,
      markType: 'game',
      change: change,
      reason: reason
    }]
  })
});
```

## Development

### Project Structure
```
src/
├── database/          # Database connection and migration
├── routes/            # API route handlers
├── services/          # Business logic and database operations
├── types/             # TypeScript type definitions
└── index.ts           # Main server file
```

### Adding New Features

1. **New API Endpoint**: Add route in `src/routes/`
2. **Database Changes**: Update schema in `src/database/schema.sql`
3. **Business Logic**: Add methods in `src/services/database.service.ts`
4. **Types**: Update interfaces in `src/types/index.ts`

### Testing

The application includes basic error handling and validation. For production use, consider adding:

- Unit tests with Jest
- Integration tests
- API documentation with Swagger
- Authentication and authorization

## Docker Commands

### Useful Docker Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up --build -d

# Access database
docker-compose exec postgres psql -U postgres -d "WS-Activity"

# Reset everything
docker-compose down -v
docker-compose up --build -d
```

## Production Deployment

1. **Environment Variables**: Set production values in `.env`
2. **Database**: Use production PostgreSQL instance
3. **Security**: Enable HTTPS, set proper CORS origins
4. **Monitoring**: Add logging and monitoring tools
5. **Process Management**: Use PM2 or similar for process management

## Troubleshooting

### Common Issues

1. **Docker Build Failed**
   - Ensure you're in the backend directory
   - Check Docker and Docker Compose versions
   - Try rebuilding: `docker-compose build --no-cache`

2. **Database Connection Failed**
   - Check PostgreSQL is running
   - Verify database credentials in `.env`
   - Ensure database exists

3. **Port Already in Use**
   - Change PORT in `.env`
   - Kill process using the port
   - Use different ports in docker-compose.yml

4. **Migration Errors**
   - Check database permissions
   - Verify PostgreSQL version compatibility
   - Check logs: `docker-compose logs backend`

### Debug Tips

- Use `docker-compose logs` to view service logs
- Check service status: `docker-compose ps`
- Test API endpoints with curl or Postman
- Verify database connection separately

## License

This project is part of the 和聲揸fit人 event management system.
