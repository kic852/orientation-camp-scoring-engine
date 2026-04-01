# Database Schema Fix

## Issue Description

The application is experiencing database errors related to missing columns in the `activity_logs` table:

```
Error: column "ec_name" does not exist
```

This error occurs because the database was created with an older schema that doesn't include the newer columns that were added to the `activity_logs` table.

## Missing Columns

The following columns are missing from the `activity_logs` table:
- `ec_name` (VARCHAR(100))
- `ec_group` (VARCHAR(20))
- `winning_group` (VARCHAR(20))
- `game_name` (VARCHAR(100))
- `venue_name` (VARCHAR(50))

## How to Fix

### Option 1: Automatic Fix (Recommended)

The application will automatically attempt to fix the schema when it starts up. Simply restart the application and it should resolve the issue.

### Option 2: Manual Fix via API

Make a GET request to the schema fix endpoint:

```bash
curl -X GET https://your-app-url/admin/fix-schema
```

### Option 3: Manual Fix via Script

Run the database schema fix script:

```bash
cd backend
npm run db:fix-schema
```

### Option 4: Direct Database Access

If you have direct access to the database, you can run the SQL migration manually:

```sql
-- Add ec_name column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'activity_logs' 
        AND column_name = 'ec_name'
    ) THEN
        ALTER TABLE activity_logs ADD COLUMN ec_name VARCHAR(100);
    END IF;
END $$;

-- Add ec_group column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'activity_logs' 
        AND column_name = 'ec_group'
    ) THEN
        ALTER TABLE activity_logs ADD COLUMN ec_group VARCHAR(20);
    END IF;
END $$;

-- Add winning_group column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'activity_logs' 
        AND column_name = 'winning_group'
    ) THEN
        ALTER TABLE activity_logs ADD COLUMN winning_group VARCHAR(20);
    END IF;
END $$;

-- Add game_name column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'activity_logs' 
        AND column_name = 'game_name'
    ) THEN
        ALTER TABLE activity_logs ADD COLUMN game_name VARCHAR(100);
    END IF;
END $$;

-- Add venue_name column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'activity_logs' 
        AND column_name = 'venue_name'
    ) THEN
        ALTER TABLE activity_logs ADD COLUMN venue_name VARCHAR(50);
    END IF;
END $$;
```

## Verification

After running the fix, you can verify that the columns exist by checking the database:

```sql
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'activity_logs' 
AND column_name IN ('ec_name', 'ec_group', 'winning_group', 'game_name', 'venue_name')
ORDER BY column_name;
```

## Files Created/Modified

- `src/database/add-ec-name-column.sql` - SQL migration script
- `src/database/fix-activity-logs-schema.ts` - TypeScript migration runner
- `src/index.ts` - Added schema fix endpoints and automatic fix on startup
- `package.json` - Added `db:fix-schema` script
- `fix-database-schema.js` - Simple Node.js script to run the fix

## Notes

- The migration is safe to run multiple times (it checks if columns exist before adding them)
- The fix will not affect existing data in the `activity_logs` table
- New columns will be added with NULL values for existing records 