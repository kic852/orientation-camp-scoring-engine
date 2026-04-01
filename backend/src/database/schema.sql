-- Database schema for 和聲揸fit人 application

-- Create database if it doesn't exist
-- CREATE DATABASE hesheng_db;

-- Connect to the database
-- \c hesheng_db;

-- Table 1: Game Marks - Stores the scores for each of the 24 groups
CREATE TABLE IF NOT EXISTS game_marks (
    grp VARCHAR(10) PRIMARY KEY,
    game_marks INTEGER NOT NULL DEFAULT 0,
    flag_marks INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 2: Flag Status - Tracks which group currently occupies a flag venue
CREATE TABLE IF NOT EXISTS flag_status (
    venue_name VARCHAR(50) PRIMARY KEY,
    occupied_by_grp VARCHAR(10) REFERENCES game_marks(grp) ON DELETE SET NULL,
    occupied_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table 3: Activity Logs - To support the real-time log view on the admin page
CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    message TEXT NOT NULL,
    action_type VARCHAR(50),
    affected_groups TEXT[],
    marks_changed INTEGER,
    ec_name VARCHAR(100),
    ec_group VARCHAR(20),
    winning_group VARCHAR(20),
    game_name VARCHAR(100),
    venue_name VARCHAR(50)
);

-- Table 4: Settings - Store configurable settings for games, venues, and shop items
CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    key_name VARCHAR(100) NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(category, key_name)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_game_marks_grp ON game_marks(grp);
CREATE INDEX IF NOT EXISTS idx_flag_status_venue ON flag_status(venue_name);
CREATE INDEX IF NOT EXISTS idx_flag_status_grp ON flag_status(occupied_by_grp);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action_type ON activity_logs(action_type);
CREATE INDEX IF NOT EXISTS idx_settings_category_key ON settings(category, key_name);

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_game_marks_updated_at 
    BEFORE UPDATE ON game_marks 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_flag_status_updated_at 
    BEFORE UPDATE ON flag_status 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_settings_updated_at 
    BEFORE UPDATE ON settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

