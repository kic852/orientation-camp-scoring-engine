import { Router } from 'express';
import { dbService } from '../services/database.service.js';
const router = Router();
// GET /api/marks - Get all marks for all groups
router.get('/', async (req, res) => {
    try {
        const marks = await dbService.getAllMarks();
        res.json(marks);
    }
    catch (error) {
        console.error('Error fetching all marks:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// GET /api/marks/:groupName - Get marks for a specific group
router.get('/:groupName', async (req, res) => {
    try {
        const { groupName } = req.params;
        const marks = await dbService.getMarksForGroup(groupName);
        if (!marks) {
            return res.status(404).json({ error: 'Group not found' });
        }
        res.json(marks);
    }
    catch (error) {
        console.error('Error fetching group marks:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});
// POST /api/marks/update - Update marks for one or more groups
router.post('/update', async (req, res) => {
    try {
        const { updates } = req.body;
        if (!updates || !Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Updates array is required and must not be empty'
            });
        }
        // Validate each update
        for (const update of updates) {
            if (!update.groupName || !update.markType || typeof update.change !== 'number' || !update.reason) {
                return res.status(400).json({
                    success: false,
                    error: 'Each update must have groupName, markType, change, and reason'
                });
            }
            if (update.markType !== 'game' && update.markType !== 'flag') {
                return res.status(400).json({
                    success: false,
                    error: 'markType must be either "game" or "flag"'
                });
            }
        }
        const result = await dbService.updateMarks(updates);
        if (result.success) {
            res.json(result);
        }
        else {
            res.status(400).json(result);
        }
    }
    catch (error) {
        console.error('Error updating marks:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});
export default router;
//# sourceMappingURL=marks.routes.js.map