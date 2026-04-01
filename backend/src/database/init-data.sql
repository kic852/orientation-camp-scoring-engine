-- Initialize database with required data for 和聲揸fit人 application

-- Insert initial settings data
INSERT INTO settings (category, key_name, value, description) VALUES
-- Flag Venues and their corresponding marks
('flagVenues', 'default', '{"S3": 1, "S4": 1, "N1": 1, "N3": 1, "S6": 2, "S8": 2, "N5": 2, "鏡房": 3}', 'Flag venues and their point values'),

-- Games and their corresponding marks
('games', 'default', '{"乒乓波接龍": 50, "歌詞接龍": 250, "中大歷史知識問答": {"base": 100, "bonus": 50}, "人生遊戲": "BET", "圖片配對": {"最細": 200, "中": 100, "最大": 50}, "情境唱歌": 500, "狼人真言": 200, "康樂棋眼明手快": 500}', 'Games and their point values'),

-- Skill cards and their corresponding marks
('skillCards', 'default', '{"和聲揸fit人(1分佔領卡)": 100, "和聲揸fit人(2分佔領卡)": 200, "和聲揸fit人(3分佔領卡)": 300, "和聲閘機": 200, "和聲瑪利亞": 200, "和聲洗衣機": 250, "Go Big or Go Home": 250, "和聲保安": 300, "不再懦弱": 300, "兄弟你唔好彩": 350, "Say Less": 400, "Diddy Party": 400}', 'Skill cards and their prices')
ON CONFLICT (category, key_name) DO UPDATE SET
    value = EXCLUDED.value,
    updated_at = NOW();

-- Insert all 24 groups with initial marks
INSERT INTO game_marks (grp, game_marks, flag_marks) VALUES
  ('藍1', 0, 0), ('藍2', 0, 0), ('藍3', 0, 0), ('藍4', 0, 0), ('藍5', 0, 0), ('藍6', 0, 0),
  ('黑1', 0, 0), ('黑2', 0, 0), ('黑3', 0, 0), ('黑4', 0, 0), ('黑5', 0, 0), ('黑6', 0, 0),
  ('紅1', 0, 0), ('紅2', 0, 0), ('紅3', 0, 0), ('紅4', 0, 0), ('紅5', 0, 0), ('紅6', 0, 0),
  ('紫1', 0, 0), ('紫2', 0, 0), ('紫3', 0, 0), ('紫4', 0, 0), ('紫5', 0, 0), ('紫6', 0, 0)
ON CONFLICT (grp) DO UPDATE SET
    game_marks = EXCLUDED.game_marks,
    flag_marks = EXCLUDED.flag_marks,
    updated_at = NOW();

-- Insert flag venues (initially unoccupied)
INSERT INTO flag_status (venue_name, occupied_by_grp) VALUES
  ('S3', NULL), ('S4', NULL), ('N1', NULL), ('N3', NULL), 
  ('S6', NULL), ('S8', NULL), ('N5', NULL), ('鏡房', NULL)
ON CONFLICT (venue_name) DO UPDATE SET
    occupied_by_grp = EXCLUDED.occupied_by_grp,
    updated_at = NOW();

-- Insert initial activity log entry
INSERT INTO activity_logs (message, action_type, affected_groups) VALUES
  ('Database initialized with default data', 'system_init', ARRAY['ALL_GROUPS']);

