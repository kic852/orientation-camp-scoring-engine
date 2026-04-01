-- Migration script to add ec_name column to activity_logs table
-- This fixes the "column ec_name does not exist" error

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
        RAISE NOTICE 'Added ec_name column to activity_logs table';
    ELSE
        RAISE NOTICE 'ec_name column already exists in activity_logs table';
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
        RAISE NOTICE 'Added ec_group column to activity_logs table';
    ELSE
        RAISE NOTICE 'ec_group column already exists in activity_logs table';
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
        RAISE NOTICE 'Added winning_group column to activity_logs table';
    ELSE
        RAISE NOTICE 'winning_group column already exists in activity_logs table';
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
        RAISE NOTICE 'Added game_name column to activity_logs table';
    ELSE
        RAISE NOTICE 'game_name column already exists in activity_logs table';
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
        RAISE NOTICE 'Added venue_name column to activity_logs table';
    ELSE
        RAISE NOTICE 'venue_name column already exists in activity_logs table';
    END IF;
END $$; 