import { Router } from 'express';
import { dbService } from '../services/database.service.js';
const router = Router();
// Add request logging for debugging
router.use((req, res, next) => {
    console.log(`[Settings Route] ${req.method} ${req.path} - IP: ${req.ip} - User-Agent: ${req.get('User-Agent')}`);
    next();
});
// GET /api/settings - Get all application settings
router.get('/', async (req, res) => {
    try {
        console.log('🔍 Attempting to fetch settings from database...');
        const settings = await dbService.getSettings();
        console.log('✅ Settings fetched successfully:', settings);
        res.json(settings);
    }
    catch (error) {
        console.error('❌ Error fetching settings:', error);
        console.error('Error details:', {
            message: error.message,
            stack: error.stack,
            code: error.code
        });
        res.status(500).json({
            error: 'Internal server error',
            details: process.env.NODE_ENV === 'development' ? error.message : 'Database connection failed'
        });
    }
});
// PUT /api/settings - Update application settings
router.put('/', async (req, res) => {
    try {
        const newSettings = req.body;
        // Validate required fields
        if (!newSettings.flagVenues || !newSettings.games || !newSettings.skillCards) {
            return res.status(400).json({
                success: false,
                error: 'flagVenues, games, and skillCards are required'
            });
        }
        // Validate flag venues structure
        if (typeof newSettings.flagVenues !== 'object') {
            return res.status(400).json({
                success: false,
                error: 'flagVenues must be an object'
            });
        }
        // Validate games structure
        if (typeof newSettings.games !== 'object') {
            return res.status(400).json({
                success: false,
                error: 'games must be an object'
            });
        }
        // Validate skill cards structure
        if (typeof newSettings.skillCards !== 'object') {
            return res.status(400).json({
                success: false,
                error: 'skillCards must be an object'
            });
        }
        await dbService.updateSettings(newSettings);
        const response = {
            success: true,
            message: 'Settings updated successfully'
        };
        res.json(response);
    }
    catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});
export default router;
//# sourceMappingURL=settings.routes.js.map