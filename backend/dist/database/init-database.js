import { pool } from './connection.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export async function initializeDatabase() {
    const client = await pool.connect();
    try {
        console.log('🔧 Initializing database...');
        // Read and execute schema
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
        console.log('📋 Creating database schema...');
        await client.query(schemaSQL);
        console.log('✅ Database schema created successfully');
        // Read and execute initial data
        const initDataPath = path.join(__dirname, 'init-data.sql');
        const initDataSQL = fs.readFileSync(initDataPath, 'utf8');
        console.log('📊 Inserting initial data...');
        await client.query(initDataSQL);
        console.log('✅ Initial data inserted successfully');
        console.log('🎉 Database initialization completed!');
    }
    catch (error) {
        console.error('❌ Database initialization failed:', error);
        // Check if it's just a "table already exists" error
        if (error.code === '42P07') {
            console.log('ℹ️ Tables already exist, skipping initialization');
            return;
        }
        throw error;
    }
    finally {
        client.release();
    }
}
export async function checkDatabaseTables() {
    try {
        const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('settings', 'game_marks', 'flag_status', 'activity_logs')
    `);
        const existingTables = result.rows.map(row => row.table_name);
        console.log('📋 Existing database tables:', existingTables);
        return existingTables;
    }
    catch (error) {
        console.error('❌ Error checking database tables:', error);
        return [];
    }
}
//# sourceMappingURL=init-database.js.map