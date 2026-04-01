import { ActivityLog, MarkUpdate, Settings } from '../types/index.js';
export declare class DatabaseService {
    getAllMarks(): Promise<{
        [key: string]: {
            gameMarks: number;
            flagMarks: number;
        };
    }>;
    getMarksForGroup(groupName: string): Promise<{
        gameMarks: number;
        flagMarks: number;
    } | null>;
    updateMarks(updates: MarkUpdate[]): Promise<{
        success: boolean;
        updatedMarks?: any[];
        error?: string;
    }>;
    getFlagStatus(): Promise<{
        [key: string]: string | null;
    }>;
    updateFlagStatus(venue: string, group: string | null): Promise<void>;
    getSettings(): Promise<Settings>;
    updateSettings(newSettings: Settings): Promise<void>;
    getLogs(limit?: number): Promise<ActivityLog[]>;
    resetDatabase(): Promise<void>;
    healthCheck(): Promise<boolean>;
}
export declare const dbService: DatabaseService;
//# sourceMappingURL=database.service.d.ts.map