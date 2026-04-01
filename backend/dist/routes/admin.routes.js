import { Router } from 'express';
import { dbService } from '../services/database.service.js';
const router = Router();
// GET /api/admin/health - Health check endpoint
router.get('/health', async (req, res) => {
    try {
        const isHealthy = await dbService.healthCheck();
        if (isHealthy) {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                database: 'connected'
            });
        }
        else {
            res.status(503).json({
                status: 'unhealthy',
                timestamp: new Date().toISOString(),
                database: 'disconnected'
            });
        }
    }
    catch (error) {
        console.error('Health check failed:', error);
        res.status(503).json({
            status: 'unhealthy',
            timestamp: new Date().toISOString(),
            database: 'error',
            error: 'Health check failed'
        });
    }
});
// POST /api/admin/reset - Reset database to initial state
router.post('/reset', async (req, res) => {
    try {
        // In a production environment, you might want to add authentication here
        // to ensure only authorized users can reset the database
        await dbService.resetDatabase();
        res.json({
            success: true,
            message: 'Database reset successfully',
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('Database reset failed:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to reset database'
        });
    }
});
// GET /api/admin/stats - Get database statistics
router.get('/stats', async (req, res) => {
    try {
        const marks = await dbService.getAllMarks();
        const flagStatus = await dbService.getFlagStatus();
        const logs = await dbService.getLogs(10);
        // Calculate statistics
        const totalGroups = Object.keys(marks).length;
        const totalGameMarks = Object.values(marks).reduce((sum, group) => sum + group.gameMarks, 0);
        const totalFlagMarks = Object.values(marks).reduce((sum, group) => sum + group.flagMarks, 0);
        const occupiedVenues = Object.values(flagStatus).filter(group => group !== null).length;
        const totalVenues = Object.keys(flagStatus).length;
        res.json({
            groups: {
                total: totalGroups,
                averageGameMarks: Math.round(totalGameMarks / totalGroups),
                averageFlagMarks: Math.round(totalFlagMarks / totalGroups)
            },
            venues: {
                total: totalVenues,
                occupied: occupiedVenues,
                available: totalVenues - occupiedVenues
            },
            recentActivity: {
                count: logs.length,
                latest: logs[0] || null
            },
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
export default router;
//# sourceMappingURL=admin.routes.js.map