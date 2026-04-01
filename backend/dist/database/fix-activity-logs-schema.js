import { pool } from './connection.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export async function fixActivityLogsSchema() {
    const client = await pool.connect();
    try {
        console.log('🔧 Fixing activity_logs table schema...');
        // Read and execute the migration SQL
        const migrationPath = path.join(__dirname, 'add-ec-name-column.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        console.log('📋 Running migration to add missing columns...');
        await client.query(migrationSQL);
        console.log('✅ Migration completed successfully');
        // Verify the columns exist
        console.log('🔍 Verifying columns exist...');
        const result = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'activity_logs' 
      AND column_name IN ('ec_name', 'ec_group', 'winning_group', 'game_name', 'venue_name')
      ORDER BY column_name
    `);
        const existingColumns = result.rows.map(row => row.column_name);
        console.log('📋 Found columns in activity_logs:', existingColumns);
        const expectedColumns = ['ec_name', 'ec_group', 'winning_group', 'game_name', 'venue_name'];
        const missingColumns = expectedColumns.filter(col => !existingColumns.includes(col));
        if (missingColumns.length === 0) {
            console.log('✅ All expected columns are present in activity_logs table');
        }
        else {
            console.log('⚠️ Missing columns:', missingColumns);
        }
    }
    catch (error) {
        console.error('❌ Migration failed:', error);
        throw error;
    }
    finally {
        client.release();
    }
}
// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    fixActivityLogsSchema().catch(console.error);
}
//# sourceMappingURL=fix-activity-logs-schema.js.map