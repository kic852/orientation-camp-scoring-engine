import { pool } from './connection.js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
async function runMigrations() {
    try {
        console.log('Starting database migration...');
        // Read and execute schema
        const schemaPath = join(__dirname, 'schema.sql');
        const schema = readFileSync(schemaPath, 'utf8');
        console.log('Creating database schema...');
        await pool.query(schema);
        console.log('Schema created successfully');
        // Insert initial data for the 24 groups
        console.log('Inserting initial group data...');
        const allGroups = [
            '藍1', '藍2', '藍3', '藍4', '藍5', '藍6',
            '黑1', '黑2', '黑3', '黑4', '黑5', '黑6',
            '紅1', '紅2', '紅3', '紅4', '紅5', '紅6',
            '紫1', '紫2', '紫3', '紫4', '紫5', '紫6'
        ];
        for (const group of allGroups) {
            await pool.query('INSERT INTO game_marks (grp, game_marks, flag_marks) VALUES ($1, $2, $3) ON CONFLICT (grp) DO NOTHING', [group, 1000, 0]);
        }
        console.log('Initial groups inserted successfully');
        // Insert initial flag venues
        console.log('Inserting initial flag venues...');
        const flagVenues = ['S3', 'S4', 'N1', 'N3', 'S6', 'S8', 'N5', '鏡房'];
        for (const venue of flagVenues) {
            await pool.query('INSERT INTO flag_status (venue_name, occupied_by_grp) VALUES ($1, $2) ON CONFLICT (venue_name) DO NOTHING', [venue, null]);
        }
        console.log('Initial flag venues inserted successfully');
        // Insert initial settings
        console.log('Inserting initial settings...');
        const initialSettings = [
            {
                category: 'flagVenues',
                key_name: 'default',
                value: { "S3": 1, "S4": 1, "N1": 1, "N3": 1, "S6": 2, "S8": 2, "N5": 2, "鏡房": 3 },
                description: 'Default flag venue points'
            },
            {
                category: 'games',
                key_name: 'default',
                value: {
                    "乒乓波接龍": 50,
                    "歌詞接龍": 250,
                    "狼人真言": 200,
                    "康樂棋眼明手快": 500,
                    "情境唱歌": 500,
                    "中大歷史知識問答": { "base": 100, "bonus": 50 },
                    "人生遊戲": "BET",
                    "圖片配對": { "最細": 200, "中": 100, "最大": 50 }
                },
                description: 'Default game points'
            },
            {
                category: 'skillCards',
                key_name: 'default',
                value: {
                    "和聲揸fit人(1分佔領卡)": 100,
                    "和聲揸fit人(2分佔領卡)": 200,
                    "和聲揸fit人(3分佔領卡)": 300,
                    "和聲閘機": 200,
                    "和聲瑪利亞": 200,
                    "和聲洗衣機": 250,
                    "Go Big or Go Home": 250,
                    "和聲保安": 300,
                    "不再懦弱": 300,
                    "兄弟你唔好彩": 350,
                    "Say Less": 400,
                    "Diddy Party": 400
                },
                description: 'Default skill card prices'
            }
        ];
        for (const setting of initialSettings) {
            await pool.query('INSERT INTO settings (category, key_name, value, description) VALUES ($1, $2, $3, $4) ON CONFLICT (category, key_name) DO UPDATE SET value = $3, description = $4, updated_at = NOW()', [setting.category, setting.key_name, JSON.stringify(setting.value), setting.description]);
        }
        console.log('Initial settings inserted successfully');
        console.log('Migration completed successfully!');
    }
    catch (error) {
        console.error('Migration failed:', error);
        throw error;
    }
    finally {
        await pool.end();
    }
}
// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    runMigrations().catch(console.error);
}
export { runMigrations };
//# sourceMappingURL=migrate.js.map