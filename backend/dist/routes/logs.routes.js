import { Router } from 'express';
import { dbService } from '../services/database.service.js';
const router = Router();
// GET /api/logs - Get activity logs
router.get('/', async (req, res) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : 50;
        // Validate limit parameter
        if (isNaN(limit) || limit < 1 || limit > 1000) {
            return res.status(400).json({
                error: 'Limit must be a number between 1 and 1000'
            });
        }
        const logs = await dbService.getLogs(limit);
        res.json({ logs });
    }
    catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
export default router;
//# sourceMappingURL=logs.routes.js.map