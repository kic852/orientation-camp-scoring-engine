// Types and interfaces for 和聲揸fit人 backend

export type ECGroup = '紅組' | '藍組' | '黑組' | '紫組';
export type Role = '跟組EC' | 'Hold Game EC' | '商店老闆' | 'Admin';

export const EC_GROUPS: ECGroup[] = ['紅組', '藍組', '黑組', '紫組'];
export const ROLES: Role[] = ['跟組EC', 'Hold Game EC', '商店老闆'];

export const ALL_GROUPS = [
  '藍1', '藍2', '藍3', '藍4', '藍5', '藍6',
  '黑1', '黑2', '黑3', '黑4', '黑5', '黑6',
  '紅1', '紅2', '紅3', '紅4', '紅5', '紅6',
  '紫1', '紫2', '紫3', '紫4', '紫5', '紫6'
];

// Database types
export interface GameMarks {
  grp: string;
  game_marks: number;
  flag_marks: number;
  created_at: Date;
  updated_at: Date;
}

export interface FlagStatus {
  venue_name: string;
  occupied_by_grp: string | null;
  occupied_at: Date;
  updated_at: Date;
}

export interface ActivityLog {
  id: number;
  timestamp: Date;
  message: string;
  action_type: string | null;
  affected_groups: string[] | null;
  marks_changed: number | null;
  ec_name: string | null;
  ec_group: string | null;
  winning_group: string | null;
  game_name: string | null;
  venue_name: string | null;
}

export interface Setting {
  id: number;
  category: string;
  key_name: string;
  value: any;
  description: string | null;
  created_at: Date;
  updated_at: Date;
}

// Settings types
export interface FlagVenues {
  [key: string]: number;
}

export interface Games {
  [key: string]: number | { base: number; bonus: number } | 'BET' | { [key: string]: number };
}

export interface SkillCards {
  [key: string]: number;
}

export interface Settings {
  flagVenues: FlagVenues;
  games: Games;
  skillCards: SkillCards;
}

// API request/response types
export interface MarkUpdate {
  groupName: string;
  markType: 'game' | 'flag';
  change: number;
  reason: string;
  ecName: string;
  ecGroup: string;
  gameName?: string;
  venueName?: string;
}

export interface MarkUpdateRequest {
  updates: MarkUpdate[];
}

export interface MarkUpdateResponse {
  success: boolean;
  updatedMarks?: Array<{
    groupName: string;
    newGameMarks?: number;
    newFlagMarks?: number;
  }>;
  error?: string;
}

export interface MarksResponse {
  [key: string]: {
    gameMarks: number;
    flagMarks: number;
  };
}

export interface GroupMarksResponse {
  gameMarks: number;
  flagMarks: number;
}

export interface SettingsResponse {
  flagVenues: FlagVenues;
  games: Games;
  skillCards: SkillCards;
}

export interface SettingsUpdateRequest {
  flagVenues: FlagVenues;
  games: Games;
  skillCards: SkillCards;
}

export interface SettingsUpdateResponse {
  success: boolean;
  message: string;
}

export interface LogsResponse {
  logs: string[];
}

// Game-specific types
export interface GameResult {
  winningGroup: string;
  losingGroup?: string;
  gameType: string;
  points: number;
  isResign?: boolean;
  isBonus?: boolean;
  photoSize?: string;
  betAmount?: number;
}

export interface FlagOccupation {
  venue: string;
  group: string;
  action: 'occupy' | 'extend' | 'finish' | 'new';
}

export interface SkillCardPurchase {
  group: string;
  cards: { [cardName: string]: number };
}

