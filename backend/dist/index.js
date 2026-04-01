import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
// Import routes
import marksRoutes from './routes/marks.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import logsRoutes from './routes/logs.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { dbService } from './services/database.service.js';
import { initializeDatabase, checkDatabaseTables } from './database/init-database.js';
import { fixActivityLogsSchema } from './database/fix-activity-logs-schema.js';
// Load environment variables
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;
// Trust proxy for Render.com (needed for rate limiting)
app.set('trust proxy', 1);
// Security middleware
app.use(helmet());
// CORS configuration - More permissive for debugging
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) {
            console.log('🌐 CORS: Allowing request with no origin');
            return callback(null, true);
        }
        const allowedOrigins = process.env.CORS_ORIGIN
            ? process.env.CORS_ORIGIN.split(',')
            : process.env.NODE_ENV === 'production'
                ? ['https://ws-activity.onrender.com', 'https://ws-activity.onrender.com/'] // Your Render.com frontend domain
                : ['http://localhost:3000', 'http://localhost:5173']; // Vite default ports
        console.log(`🌐 CORS: Checking origin "${origin}" against allowed origins:`, allowedOrigins);
        // Check if origin is allowed
        if (allowedOrigins.includes(origin)) {
            console.log(`✅ CORS: Allowing origin "${origin}"`);
            callback(null, true);
        }
        else {
            console.log(`🚫 CORS blocked origin: "${origin}"`);
            console.log(`🚫 CORS allowed origins:`, allowedOrigins);
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Origin', 'Accept']
};
// Apply CORS middleware
app.use(cors(corsOptions));
// Handle preflight requests
app.options('*', cors(corsOptions));
// Temporary CORS bypass for debugging (remove in production)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Origin, Accept');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    }
    else {
        next();
    }
});
// Log CORS configuration
console.log(`🌐 CORS configuration:`, {
    corsOrigin: process.env.CORS_ORIGIN,
    nodeEnv: process.env.NODE_ENV,
    allowedOrigins: process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(',')
        : process.env.NODE_ENV === 'production'
            ? ['https://ws-activity.onrender.com', 'https://ws-activity.onrender.com/']
            : ['http://localhost:3000', 'http://localhost:5173']
});
// Rate limiting - More lenient for development
const generalLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'), // 1 minute default
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000'), // limit each IP to 1000 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
});
// More lenient rate limiting for settings (frequently accessed during development)
const settingsLimiter = rateLimit({
    windowMs: 60000, // 1 minute
    max: 5000, // 5000 requests per minute for settings
    message: {
        error: 'Too many requests to settings endpoint, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});
// Log rate limiting configuration
console.log(`🔒 General rate limiting: ${process.env.RATE_LIMIT_MAX_REQUESTS || '1000'} requests per ${process.env.RATE_LIMIT_WINDOW_MS || '60000'}ms`);
console.log(`🔒 Settings rate limiting: 5000 requests per minute`);
// Apply rate limiting
app.use('/api/', generalLimiter);
app.use('/api/settings', settingsLimiter);
// Compression middleware
app.use(compression());
// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path} - ${req.ip}`);
    next();
});
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: '和聲揸fit人 Backend API',
        cors: {
            origin: req.headers.origin,
            allowedOrigins: process.env.CORS_ORIGIN
                ? process.env.CORS_ORIGIN.split(',')
                : process.env.NODE_ENV === 'production'
                    ? ['https://ws-activity.onrender.com', 'https://ws-activity.onrender.com/']
                    : ['http://localhost:3000', 'http://localhost:5173']
        }
    });
});
// Database health check endpoint
app.get('/health/db', async (req, res) => {
    try {
        const isHealthy = await dbService.healthCheck();
        if (isHealthy) {
            res.json({
                status: 'ok',
                timestamp: new Date().toISOString(),
                database: 'Connected'
            });
        }
        else {
            res.status(500).json({
                status: 'error',
                timestamp: new Date().toISOString(),
                database: 'Connection failed'
            });
        }
    }
    catch (error) {
        res.status(500).json({
            status: 'error',
            timestamp: new Date().toISOString(),
            database: 'Connection error',
            error: error.message
        });
    }
});
// Database initialization endpoint
app.post('/admin/init-db', async (req, res) => {
    try {
        console.log('🔧 Manual database initialization requested...');
        await initializeDatabase();
        res.json({
            status: 'success',
            message: 'Database initialized successfully',
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('❌ Manual database initialization failed:', error);
        res.status(500).json({
            status: 'error',
            message: 'Database initialization failed',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});
// GET endpoint for database initialization (easier to test)
app.get('/admin/init-db', async (req, res) => {
    try {
        console.log('🔧 Manual database initialization requested via GET...');
        await initializeDatabase();
        res.json({
            status: 'success',
            message: 'Database initialized successfully',
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('❌ Manual database initialization failed:', error);
        res.status(500).json({
            status: 'error',
            message: 'Database initialization failed',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});
// Database schema fix endpoint
app.post('/admin/fix-schema', async (req, res) => {
    try {
        console.log('🔧 Manual schema fix requested...');
        await fixActivityLogsSchema();
        res.json({
            status: 'success',
            message: 'Database schema fixed successfully',
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('❌ Manual schema fix failed:', error);
        res.status(500).json({
            status: 'error',
            message: 'Database schema fix failed',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});
// GET endpoint for schema fix (easier to test)
app.get('/admin/fix-schema', async (req, res) => {
    try {
        console.log('🔧 Manual schema fix requested via GET...');
        await fixActivityLogsSchema();
        res.json({
            status: 'success',
            message: 'Database schema fixed successfully',
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('❌ Manual schema fix failed:', error);
        res.status(500).json({
            status: 'error',
            message: 'Database schema fix failed',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});
// Rate limit status endpoint (for debugging)
app.get('/rate-limit-status', (req, res) => {
    res.json({
        general: {
            windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
            maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000')
        },
        settings: {
            windowMs: 60000,
            maxRequests: 5000
        },
        currentTime: new Date().toISOString()
    });
});
// API routes
app.use('/api/marks', marksRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/admin', adminRoutes);
// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.originalUrl,
        method: req.method
    });
});
// Global error handler
app.use((error, req, res, next) => {
    console.error('Global error handler:', error);
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal server error';
    res.status(statusCode).json({
        error: message,
        timestamp: new Date().toISOString(),
        path: req.path
    });
});
// Start server
console.log('🚀 Attempting to start server...');
app.listen(PORT, () => {
    console.log(`✅ Server started successfully on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🔧 Admin panel: http://localhost:${PORT}/api/admin/health`);
    console.log(`📝 API docs: Available at http://localhost:${PORT}/api/`);
    // Initialize database after server is fully started
    setTimeout(async () => {
        try {
            console.log('🔧 Starting database initialization...');
            const existingTables = await checkDatabaseTables();
            console.log('📋 Found existing tables:', existingTables);
            if (existingTables.length === 0) {
                console.log('🆕 No tables found, initializing database...');
                await initializeDatabase();
            }
            else {
                console.log('✅ Database tables already exist, skipping initialization');
                // Check if we need to fix the schema (add missing columns)
                console.log('🔧 Checking if schema needs to be fixed...');
                try {
                    await fixActivityLogsSchema();
                }
                catch (error) {
                    console.error('⚠️ Schema fix failed, but continuing:', error.message);
                }
            }
        }
        catch (error) {
            console.error('❌ Failed to initialize database:', error);
            console.error('Error details:', error.message, error.stack);
        }
    }, 2000); // Wait 2 seconds for server to fully start
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});
export default app;
//# sourceMappingURL=index.js.map