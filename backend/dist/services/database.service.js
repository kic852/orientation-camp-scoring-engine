import { pool } from '../database/connection.js';
export class DatabaseService {
    // Game Marks operations
    async getAllMarks() {
        const result = await pool.query('SELECT grp, game_marks, flag_marks FROM game_marks ORDER BY grp');
        const marks = {};
        result.rows.forEach(row => {
            marks[row.grp] = {
                gameMarks: row.game_marks,
                flagMarks: row.flag_marks
            };
        });
        return marks;
    }
    async getMarksForGroup(groupName) {
        const result = await pool.query('SELECT game_marks, flag_marks FROM game_marks WHERE grp = $1', [groupName]);
        if (result.rows.length === 0)
            return null;
        const row = result.rows[0];
        return {
            gameMarks: row.game_marks,
            flagMarks: row.flag_marks
        };
    }
    async updateMarks(updates) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const updatedMarks = [];
            for (const update of updates) {
                // Check if group has sufficient marks for negative changes
                if (update.change < 0) {
                    const currentMarks = await this.getMarksForGroup(update.groupName);
                    if (!currentMarks) {
                        await client.query('ROLLBACK');
                        return { success: false, error: `Group ${update.groupName} not found` };
                    }
                    const currentValue = update.markType === 'game' ? currentMarks.gameMarks : currentMarks.flagMarks;
                    if (currentValue + update.change < 0) {
                        await client.query('ROLLBACK');
                        return {
                            success: false,
                            error: `Insufficient marks for group ${update.groupName} to ${update.markType === 'game' ? 'lose' : 'spend'} ${Math.abs(update.change)}`
                        };
                    }
                }
                // Update marks
                const column = update.markType === 'game' ? 'game_marks' : 'flag_marks';
                const result = await client.query(`UPDATE game_marks SET ${column} = ${column} + $1 WHERE grp = $2 RETURNING ${column}`, [update.change, update.groupName]);
                if (result.rows.length === 0) {
                    await client.query('ROLLBACK');
                    return { success: false, error: `Group ${update.groupName} not found` };
                }
                const newValue = result.rows[0][column];
                updatedMarks.push({
                    groupName: update.groupName,
                    [`new${update.markType.charAt(0).toUpperCase() + update.markType.slice(1)}Marks`]: newValue
                });
                // Log the activity with detailed information
                await client.query('INSERT INTO activity_logs (message, action_type, affected_groups, marks_changed, ec_name, ec_group, winning_group, game_name, venue_name) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)', [
                    update.reason,
                    'mark_update',
                    [update.groupName],
                    update.change,
                    update.ecName,
                    update.ecGroup,
                    update.markType === 'game' ? update.groupName : null, // winning group for games
                    update.gameName || null,
                    update.venueName || null
                ]);
            }
            await client.query('COMMIT');
            return { success: true, updatedMarks };
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Flag Status operations
    async getFlagStatus() {
        const result = await pool.query('SELECT venue_name, occupied_by_grp FROM flag_status ORDER BY venue_name');
        const status = {};
        result.rows.forEach(row => {
            status[row.venue_name] = row.occupied_by_grp;
        });
        return status;
    }
    async updateFlagStatus(venue, group) {
        await pool.query('UPDATE flag_status SET occupied_by_grp = $1, occupied_at = NOW() WHERE venue_name = $2', [group, venue]);
    }
    // Settings operations
    async getSettings() {
        const result = await pool.query('SELECT category, key_name, value FROM settings WHERE key_name = $1', ['default']);
        const settings = {
            flagVenues: {},
            games: {},
            skillCards: {}
        };
        result.rows.forEach(row => {
            if (row.category === 'flagVenues') {
                settings.flagVenues = row.value;
            }
            else if (row.category === 'games') {
                settings.games = row.value;
            }
            else if (row.category === 'skillCards') {
                settings.skillCards = row.value;
            }
        });
        return settings;
    }
    async updateSettings(newSettings) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            // Update flag venues
            await client.query('UPDATE settings SET value = $1, updated_at = NOW() WHERE category = $2 AND key_name = $3', [JSON.stringify(newSettings.flagVenues), 'flagVenues', 'default']);
            // Update games
            await client.query('UPDATE settings SET value = $1, updated_at = NOW() WHERE category = $2 AND key_name = $3', [JSON.stringify(newSettings.games), 'games', 'default']);
            // Update skill cards
            await client.query('UPDATE settings SET value = $1, updated_at = NOW() WHERE category = $2 AND key_name = $3', [JSON.stringify(newSettings.skillCards), 'skillCards', 'default']);
            // Log the activity
            await client.query('INSERT INTO activity_logs (message, action_type) VALUES ($1, $2)', ['ADMIN: Settings updated', 'settings_update']);
            await client.query('COMMIT');
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    // Activity Logs operations
    async getLogs(limit = 50) {
        const result = await pool.query('SELECT id, message, timestamp, action_type, affected_groups, marks_changed, ec_name, ec_group, winning_group, game_name, venue_name FROM activity_logs ORDER BY timestamp DESC LIMIT $1', [limit]);
        return result.rows.map(row => ({
            id: row.id,
            timestamp: row.timestamp,
            message: row.message,
            action_type: row.action_type,
            affected_groups: row.affected_groups,
            marks_changed: row.marks_changed,
            ec_name: row.ec_name,
            ec_group: row.ec_group,
            winning_group: row.winning_group,
            game_name: row.game_name,
            venue_name: row.venue_name
        }));
    }
    // Utility methods
    async resetDatabase() {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            // Reset all marks to initial values
            await client.query('UPDATE game_marks SET game_marks = 0, flag_marks = 0');
            // Reset flag status
            await client.query('UPDATE flag_status SET occupied_by_grp = NULL');
            // Clear activity logs
            await client.query('DELETE FROM activity_logs');
            await client.query('COMMIT');
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    async healthCheck() {
        try {
            const result = await pool.query('SELECT 1');
            return result.rows.length > 0;
        }
        catch (error) {
            return false;
        }
    }
}
export const dbService = new DatabaseService();
//# sourceMappingURL=database.service.js.map