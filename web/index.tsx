import React, { useState, useEffect, useContext, createContext, useRef, Suspense, lazy, Component, ReactNode, ErrorInfo, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

export type ECGroup = '紅組' | '藍組' | '黑組' | '紫組';
export type Role = '跟組EC' | 'Hold Game EC' | '商店老闆' | 'Admin';
export type Page = 'APP' | 'DASHBOARD' | 'ADMIN';

export const EC_GROUPS: ECGroup[] = ['紅組', '藍組', '黑組', '紫組'];
export const ROLES: Role[] = ['跟組EC', 'Hold Game EC', '商店老闆'];
export const ALL_GROUPS = [
  '藍1', '藍2', '藍3', '藍4', '藍5', '藍6',
  '黑1', '黑2', '黑3', '黑4', '黑5', '黑6',
  '紅1', '紅2', '紅3', '紅4', '紅5', '紅6',
  '紫1', '紫2', '紫3', '紫4', '紫5', '紫6'
];

export const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://hesheng-backend.onrender.com/api'
  : 'http://localhost:3001/api';

export const BACKEND_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://hesheng-backend.onrender.com'
  : 'http://localhost:3001';

// ============================================================================
// GLOBAL ERROR HANDLING
// ============================================================================

// Prevent unhandled promise rejections from causing issues
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  event.preventDefault(); // Prevent the default browser behavior
});

// Prevent any other errors from causing page reloads
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
  event.preventDefault();
});

// Debug: Log any navigation attempts
window.addEventListener('beforeunload', (event) => {
  console.log('Page is about to unload/reload. Stack trace:', new Error().stack);
  // Don't prevent the reload, just log it for debugging
});

// Debug: Log any form submissions
document.addEventListener('submit', (event) => {
  console.log('Form submission detected:', event.target);
  event.preventDefault(); // Prevent any form submissions
});

// Debug: Log any button clicks
document.addEventListener('click', (event) => {
  if (event.target instanceof HTMLButtonElement) {
    console.log('Button clicked:', event.target.id, event.target.name, event.target.value);
  }
});

// ============================================================================
// API SERVICE
// ============================================================================

export class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      console.log(`Making API request to: ${this.baseUrl}${endpoint}`);
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      console.log(`API response status: ${response.status} for ${endpoint}`);

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        console.error(`API error response for ${endpoint}:`, error);
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      // Handle responses with no content
      const text = await response.text();
      const result = text ? JSON.parse(text) : null;
      console.log(`API success response for ${endpoint}:`, result);
      return result;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  async getAllMarks(): Promise<Record<string, { gameMarks: number; flagMarks: number }>> {
    return this.request('/marks');
  }

  async getMarksForGroup(groupName: string): Promise<{ gameMarks: number; flagMarks: number }> {
    return this.request(`/marks/${groupName}`);
  }

  async updateMarks(updates: Array<{
    groupName: string;
    markType: 'game' | 'flag';
    change: number;
    reason: string;
    ecName: string;
    ecGroup: string;
    gameName?: string;
    venueName?: string;
  }>): Promise<any> {
    return this.request('/marks/update', {
      method: 'POST',
      body: JSON.stringify({ updates }),
    });
  }

  async getSettings(): Promise<Settings> {
    return this.request('/settings');
  }

  async updateSettings(settings: Settings): Promise<any> {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async getLogs(limit: number = 50): Promise<any[]> {
    const response = await this.request(`/logs?limit=${limit}`) as { logs: any[] };
    return response.logs || [];
  }
}

export const apiService = new ApiService(API_BASE_URL);

// ============================================================================
// TYPES (dependent on API response)
// ============================================================================

export type Settings = {
    flagVenues: Record<string, number>;
    games: Record<string, any>;
    skillCards: Record<string, number>;
};


// ============================================================================
// APP CONTEXT
// ============================================================================

export interface IUser {
    name: string;
    ecGroup: ECGroup;
    role: Role;
}
export interface IAppContext {
    user: IUser | null;
    login: (user: IUser) => void;
    page: Page;
    setPage: (page: Page, url: string) => void;
    showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
    settings: Settings | null;
    isSettingsLoading: boolean;
}
export const AppContext = createContext<IAppContext>(null!);

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

export const LoadingSpinner = () => <div className="spinner">Loading...</div>;

interface ToastProps {
    message: string;
    type: 'success' | 'error' | 'info';
    onDismiss: () => void;
}

const Toast = ({ message, type, onDismiss }: ToastProps) => {
    useEffect(() => {
        const timer = setTimeout(onDismiss, 3000);
        return () => clearTimeout(timer);
    }, [onDismiss]);
    return <div className={`toast ${type}`}>{message}</div>;
};

const AccessDenied = () => (
    <div className="card">
        <h2>Access Denied</h2>
        <p>You do not have permission to view this page.</p>
    </div>
);

// ============================================================================
// LOGIN COMPONENT
// ============================================================================

const Login = () => {
    const { login } = useContext(AppContext);
    const [name, setName] = useState('');
    const [ecGroup, setEcGroup] = useState<ECGroup>(EC_GROUPS[0]);
    const [role, setRole] = useState<Role | null>(null);

    const handleLogin = () => {
        if (name.trim() && ecGroup && role) {
            login({ name, ecGroup, role });
        } else {
            alert('Please fill in all fields.');
        }
    };
    
    return (
        <div className="card">
            <h1>和聲揸fit人</h1>
            <div className="form-group">
                <label htmlFor="name">Name</label>
                <input id="name" type="text" value={name} onChange={e => setName(e.target.value)} className="input" placeholder="Your Name" />
            </div>
            <div className="form-group">
                <label htmlFor="ec-group">Grp Of EC</label>
                <select id="ec-group" value={ecGroup} onChange={e => setEcGroup(e.target.value as ECGroup)} className="select">
                    {EC_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
            </div>
            <div className="form-group">
                <label id="role-label">Role</label>
                <div className="role-selection" role="group" aria-labelledby="role-label">
                    {ROLES.map(r => (
                                            <button 
                        key={r} 
                        id={`role-${r.replace(/\s+/g, '-').toLowerCase()}`}
                        name="role"
                        value={r}
                        type="button"
                        onClick={() => setRole(r)} 
                        className={`role-btn ${role === r ? 'selected' : ''}`}
                    >
                        {r}
                    </button>
                    ))}
                </div>
            </div>
            <button 
                type="button"
                onClick={handleLogin} 
                disabled={!name || !role} 
                className="btn btn-primary"
            >
                Start
            </button>
        </div>
    );
};

// ============================================================================
// HEADER & NAVIGATION
// ============================================================================

const Header = () => {
    const { user, page, setPage } = useContext(AppContext);
    if (!user) return null;

    return (
      <>
        <header className="app-header">
            <h1>和聲揸fit人</h1>
            <div className="user-info">
                {user.name} (<span>{user.role}</span>)
            </div>
        </header>
        <nav className="app-nav">
            <button 
                id="nav-app"
                name="nav-page"
                value="APP"
                type="button"
                className={`nav-btn ${page === 'APP' ? 'active' : ''}`} 
                onClick={() => setPage('APP', '/')}
            >
                App
            </button>
            {user.role === 'Admin' && (
                <>
                    <button 
                        id="nav-dashboard"
                        name="nav-page"
                        value="DASHBOARD"
                        type="button"
                        className={`nav-btn ${page === 'DASHBOARD' ? 'active' : ''}`} 
                        onClick={() => setPage('DASHBOARD', '/dashboard')}
                    >
                        Dashboard
                    </button>
                    <button 
                        id="nav-admin"
                        name="nav-page"
                        value="ADMIN"
                        type="button"
                        className={`nav-btn ${page === 'ADMIN' ? 'active' : ''}`} 
                        onClick={() => setPage('ADMIN', '/admin')}
                    >
                        Admin
                    </button>
                </>
            )}
        </nav>
      </>
    );
};


// ============================================================================
// ROLE: 跟組EC
// ============================================================================
const FollowGroupEC = React.memo(() => {
    console.log('👥 FollowGroupEC rendering - checking for unnecessary re-renders');
    
    const { showToast, user } = useContext(AppContext);
    
    const [selectedGroup, setSelectedGroup] = useState(ALL_GROUPS[0]);
    const [view, setView] = useState<'CHECK' | 'GAME' | null>(null);
    const [marks, setMarks] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    // Game state
    const [losingGroup, setLosingGroup] = useState(ALL_GROUPS[1]);
    const [resigned, setResigned] = useState(false);

    // Track initialization to prevent state resets
    const componentInitialized = useRef(false);
    
    useEffect(() => {
        if (!componentInitialized.current) {
            console.log('FollowGroupEC component mounted');
            componentInitialized.current = true;
        }
        return () => {
            console.log('FollowGroupEC component unmounting');
        };
    }, []);

    // Memoize handlers to prevent unnecessary re-renders
    const handleCheckMarks = useCallback(async () => {
        setView('CHECK');
        setIsLoading(true);
        try {
            const data = await apiService.getMarksForGroup(selectedGroup);
            setMarks(data.gameMarks);
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to fetch marks', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [selectedGroup, showToast]);

    const handleRobGameSubmit = useCallback(async (e: React.MouseEvent) => {
        e.preventDefault();
        
        if(selectedGroup === losingGroup) {
            showToast("Winning and losing groups cannot be the same.", 'error');
            return;
        }
        
        setIsLoading(true);
        const points = resigned ? 50 : 100;
        
        try {
            const result = await apiService.updateMarks([
                { 
                    groupName: selectedGroup, 
                    markType: 'game', 
                    change: points, 
                    reason: `搶分Game win vs ${losingGroup}`,
                    ecName: user?.name || 'Unknown EC',
                    ecGroup: user?.ecGroup || 'Unknown Group',
                    gameName: '搶分Game'
                },
                { 
                    groupName: losingGroup, 
                    markType: 'game', 
                    change: -points, 
                    reason: `搶分Game loss vs ${selectedGroup}`,
                    ecName: user?.name || 'Unknown EC',
                    ecGroup: user?.ecGroup || 'Unknown Group',
                    gameName: '搶分Game'
                }
            ]);
            showToast(`${selectedGroup} gains ${points}, ${losingGroup} loses ${points}!`, 'success');
            setView(null);
            
        } catch (error) {
            console.error('API call failed:', error);
            showToast(error instanceof Error ? error.message : 'Failed to update marks', 'error');
        } finally {
            setIsLoading(false);
        }
    }, [selectedGroup, losingGroup, resigned, showToast]);

    const handleViewGameMode = useCallback(() => {
        setView('GAME');
    }, []);
    
    return (
        <div className="card">
            <h2>跟組EC</h2>
            <div className="form-group">
                <label htmlFor="follow-group-select">Select Your Group</label>
                <select id="follow-group-select" value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)} className="select">
                    {ALL_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
            </div>
            <div className="btn-group">
                <button 
                    id="check-marks"
                    name="action"
                    value="check-marks"
                    type="button"
                    className="btn btn-secondary" 
                    onClick={handleCheckMarks}
                >
                    Check 分
                </button>
                <button 
                    id="rob-game"
                    name="action"
                    value="rob-game"
                    type="button"
                    className="btn btn-primary" 
                    onClick={handleViewGameMode}
                >
                    搶分Game
                </button>
            </div>

            {view === 'CHECK' && (
                <div className="info-box" style={{marginTop: '1rem'}}>
                    {isLoading ? <LoadingSpinner /> : `${selectedGroup} Game Marks: ${marks}`}
                </div>
            )}
            {view === 'GAME' && (
                <div className="card" style={{marginTop: '1rem'}}>
                    <h3>搶分Game Result</h3>
                    <p>Winning Group: <strong>{selectedGroup}</strong></p>
                    <div className="form-group">
                        <label htmlFor="losing-group-select">Losing Group</label>
                        <select id="losing-group-select" value={losingGroup} onChange={e => setLosingGroup(e.target.value)} className="select">
                            {ALL_GROUPS.filter(g => g !== selectedGroup).map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                     <div className="checkbox-group">
                        <input id="resign-check" type="checkbox" checked={resigned} onChange={e => setResigned(e.target.checked)} />
                        <label htmlFor="resign-check">Losing group resigned?</label>
                    </div>
                    <button 
                        type="button"
                        onClick={handleRobGameSubmit} 
                        disabled={isLoading} 
                        className="btn btn-success" 
                        style={{marginTop: '1rem'}}
                    >
                        {isLoading ? 'Submitting...' : 'Submit'}
                    </button>
                </div>
            )}
        </div>
    );
});

// ============================================================================
// ROLE: Hold Game EC
// ============================================================================
const HoldGameEC = React.memo(() => {
    // Use localStorage to persist the mode selection
    const [mode, setMode] = useState<'佔領' | '攞分Game'>(() => {
        const savedMode = localStorage.getItem('holdGameMode');
        return (savedMode as '佔領' | '攞分Game') || '佔領';
    });

    // Save mode to localStorage whenever it changes - but only log once per change
    const prevModeRef = useRef(mode);
    useEffect(() => {
        if (prevModeRef.current !== mode) {
            localStorage.setItem('holdGameMode', mode);
            console.log('HoldGameEC mode saved to localStorage:', mode);
            prevModeRef.current = mode;
        }
    }, [mode]);

    // Memoize the mode change handler to prevent unnecessary re-renders
    const handleModeChange = useCallback((newMode: '佔領' | '攞分Game') => {
        setMode(newMode);
    }, []);

    // Get settings from context instead of loading locally
    const { settings, isSettingsLoading } = useContext(AppContext);

    if (isSettingsLoading || !settings) return <LoadingSpinner />;

    // Memoize child components to prevent unnecessary re-renders
    const occupyComponent = useMemo(() => <Occupy settings={settings} />, [settings]);
    const scoringComponent = useMemo(() => <ScoringGame settings={settings} />, [settings]);

    return (
        <div className="card">
            <h2>Hold Game EC</h2>
            <div className="toggle-buttons" style={{marginBottom: '1.5rem'}}>
                <button 
                    id="mode-occupy"
                    name="mode"
                    value="佔領"
                    type="button"
                    onClick={() => handleModeChange('佔領')} 
                    className={mode === '佔領' ? 'active' : ''}
                >
                    佔領
                </button>
                <button 
                    id="mode-scoring"
                    name="mode"
                    value="攞分Game"
                    type="button"
                    onClick={() => handleModeChange('攞分Game')} 
                    className={mode === '攞分Game' ? 'active' : ''}
                >
                    攞分Game
                </button>
            </div>
            <div style={{ display: mode === '佔領' ? 'block' : 'none' }}>
                {occupyComponent}
            </div>
            <div style={{ display: mode === '攞分Game' ? 'block' : 'none' }}>
                {scoringComponent}
            </div>
        </div>
    );
});

const Occupy = React.memo(({ settings }: { settings: Settings }) => {
    const { showToast, user } = useContext(AppContext);
    const [venue, setVenue] = useState(() => {
        // Initialize with first venue if available
        return settings && settings.flagVenues ? Object.keys(settings.flagVenues)[0] : '';
    });
    const [group, setGroup] = useState(ALL_GROUPS[0]);
    const [isLoading, setIsLoading] = useState(false);

    // Initialize venue only once when component mounts or settings first load
    useEffect(() => {
        if (settings && settings.flagVenues && Object.keys(settings.flagVenues).length > 0 && !venue) {
            setVenue(Object.keys(settings.flagVenues)[0]);
        }
    }, [settings, venue]);

    if (!settings) return <LoadingSpinner />;

    const venues = Object.keys(settings.flagVenues);

    const handleAction = async (e: React.MouseEvent, multiplier: number, action: string) => {
        e.preventDefault();
        setIsLoading(true);
        const points = settings.flagVenues[venue] * multiplier;
        try {
            await apiService.updateMarks([{ 
                groupName: group, 
                markType: 'flag', 
                change: points, 
                reason: `佔領 ${venue} (${action})`,
                ecName: user?.name || 'Unknown EC',
                ecGroup: user?.ecGroup || 'Unknown Group',
                venueName: venue
            }]);
            showToast(`${group} gained ${points} flag marks at ${venue}!`, 'success');
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to update marks', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <h3>佔領</h3>
            <div className="form-group">
                <label htmlFor="flag-venue-select">Flag Venue</label>
                <select id="flag-venue-select" value={venue} onChange={e => setVenue(e.target.value)} className="select">
                    {venues.map(v => <option key={v} value={v}>{v} ({settings.flagVenues[v]}分)</option>)}
                </select>
            </div>
            <div className="form-group">
                <label htmlFor="occupying-group-select">Occupying Group</label>
                <select id="occupying-group-select" value={group} onChange={e => setGroup(e.target.value)} className="select">
                    {ALL_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
            </div>
            <div className="btn-group">
                <button 
                    id="action-occupy-10min"
                    name="action"
                    value="occupy-10min"
                    type="button"
                    className="btn btn-secondary" 
                    onClick={(e) => handleAction(e, 1, '佔領10分鐘')} 
                    disabled={isLoading}
                >
                    佔領10分鐘
                </button>
                <button 
                    id="action-finish-game"
                    name="action"
                    value="finish-game"
                    type="button"
                    className="btn btn-success" 
                    onClick={(e) => handleAction(e, 2, '完Game')} 
                    disabled={isLoading}
                >
                    完Game
                </button>
            </div>
             <button 
                id="action-new-group"
                name="action"
                value="new-group"
                type="button"
                className="btn btn-primary" 
                style={{marginTop: '1rem'}} 
                onClick={() => showToast('Select the new group and submit action.', 'info')}
             >
                新一組佔領
             </button>
        </div>
    );
});

const ScoringGame = React.memo(({ settings }: { settings: Settings }) => {
    console.log('🎮 ScoringGame rendering - checking for unnecessary re-renders');
    
    const { showToast, user } = useContext(AppContext);
    const [game, setGame] = useState('');
    const [winner, setWinner] = useState(ALL_GROUPS[0]);
    const [isLoading, setIsLoading] = useState(false);

    // Game-specific state
    const [isBonus, setIsBonus] = useState(false); // 中大歷史知識問答
    const [betAmount, setBetAmount] = useState(100); // 人生遊戲
    const [photoSize, setPhotoSize] = useState('最細'); // 圖片配對

    // Initialize game only once when component mounts or settings first load
    const gameInitialized = useRef(false);
    useEffect(() => {
        if (settings && settings.games && Object.keys(settings.games).length > 0 && !game && !gameInitialized.current) {
            setGame(Object.keys(settings.games)[0]);
            gameInitialized.current = true;
        }
    }, [settings, game]);

    if (!settings) return <LoadingSpinner />;
    const gameNames = Object.keys(settings.games);
    const currentGameConfig = settings.games[game as keyof typeof settings.games];

    const handleSubmit = async (e: React.MouseEvent, result?: 'WIN' | 'LOSE') => {
        e.preventDefault();
        setIsLoading(true);
        let points = 0;
        let reason = `Win ${game}`;

        try {
            if (typeof currentGameConfig === 'number') {
                points = currentGameConfig;
            } else if (game === "中大歷史知識問答" && typeof currentGameConfig === 'object' && 'base' in currentGameConfig) {
                points = isBonus ? currentGameConfig.bonus : currentGameConfig.base;
                reason += isBonus ? ' (補答)' : '';
            } else if (game === "圖片配對" && typeof currentGameConfig === 'object' && '最細' in currentGameConfig) {
                points = currentGameConfig[photoSize as keyof typeof currentGameConfig];
                reason += ` (${photoSize})`;
            } else if (game === "人生遊戲") {
                if (betAmount <= 0) {
                     showToast('Bet must be positive.', 'error');
                     setIsLoading(false);
                     return;
                }
                points = result === 'WIN' ? betAmount : -betAmount;
                reason = `人生遊戲 Bet ${result}`;
            }
            
            await apiService.updateMarks([{ 
                groupName: winner, 
                markType: 'game', 
                change: points, 
                reason,
                ecName: user?.name || 'Unknown EC',
                ecGroup: user?.ecGroup || 'Unknown Group',
                gameName: game
            }]);
            showToast(`${winner} game marks ${points > 0 ? '+' : ''}${points} from ${game}!`, 'success');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to update marks';
            // Special handling for punishment case from backend
            if (errorMessage.includes("PUNISHMENT")) {
                showToast(`${winner} has 0 marks and lost the bet. PUNISHMENT!`, 'error');
            } else {
                showToast(errorMessage, 'error');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const renderGameOptions = () => {
        if (!currentGameConfig) return null;
        if (typeof currentGameConfig === 'number') {
            return (
                <button 
                    id="submit-winner"
                    name="submit-winner"
                    type="button"
                    onClick={(e) => handleSubmit(e)} 
                    disabled={isLoading} 
                    className="btn btn-success"
                >
                    Submit Winner
                </button>
            );
        }
        if (game === "中大歷史知識問答") {
            return (
                <>
                    <div className="checkbox-group" style={{margin: '1rem 0'}}>
                        <input id="bonus-check" type="checkbox" checked={isBonus} onChange={e => setIsBonus(e.target.checked)} />
                        <label htmlFor="bonus-check">補答</label>
                    </div>
                    <button 
                        id="submit-bonus"
                        name="submit-bonus"
                        type="button"
                        onClick={(e) => handleSubmit(e)} 
                        disabled={isLoading} 
                        className="btn btn-success"
                    >
                        Submit
                    </button>
                </>
            );
        }
        if (game === "圖片配對" && typeof currentGameConfig === 'object') {
            return (
                <>
                    <div className="form-group" style={{marginTop: '1rem'}}>
                        <label htmlFor="photo-size-select">Photo Size</label>
                        <select id="photo-size-select" value={photoSize} onChange={e => setPhotoSize(e.target.value)} className="select">
                            {Object.keys(currentGameConfig).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <button 
                        id="submit-photo"
                        name="submit-photo"
                        type="button"
                        onClick={(e) => handleSubmit(e)} 
                        disabled={isLoading} 
                        className="btn btn-success"
                    >
                        Submit
                    </button>
                </>
            );
        }
        if (game === "人生遊戲") {
            return (
                <>
                    <div className="form-group" style={{marginTop: '1rem'}}>
                        <label htmlFor="bet-amount-input">Bet Amount</label>
                        <input id="bet-amount-input" type="number" value={betAmount} onChange={e => setBetAmount(parseInt(e.target.value, 10) || 0)} className="input" />
                    </div>
                    <div className="btn-group">
                        <button 
                            id="game-win"
                            name="game-result"
                            value="WIN"
                            type="button"
                            onClick={(e) => handleSubmit(e, 'WIN')} 
                            disabled={isLoading} 
                            className="btn btn-success"
                        >
                            Win
                        </button>
                        <button 
                            id="game-lose"
                            name="game-result"
                            value="LOSE"
                            type="button"
                            onClick={(e) => handleSubmit(e, 'LOSE')} 
                            disabled={isLoading} 
                            className="btn btn-danger"
                        >
                            Lose
                        </button>
                    </div>
                </>
            );
        }
        return null;
    };

    return (
        <div>
            <h3>攞分Game</h3>
            <div className="form-group">
                <label htmlFor="game-select">Game</label>
                <select id="game-select" value={game} onChange={e => setGame(e.target.value)} className="select">
                    {gameNames.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
            </div>
            <div className="form-group">
                <label htmlFor="winner-group-select">Group</label>
                <select id="winner-group-select" value={winner} onChange={e => setWinner(e.target.value)} className="select">
                    {ALL_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
            </div>
            {renderGameOptions()}
        </div>
    );
});


// ============================================================================
// ROLE: 商店老闆
// ============================================================================
const ShopOwner = React.memo(() => {
    console.log('🏪 ShopOwner rendering - checking for unnecessary re-renders');
    
    const { showToast, settings, isSettingsLoading, user } = useContext(AppContext);
    const [selectedGroup, setSelectedGroup] = useState(ALL_GROUPS[0]);
    const [marks, setMarks] = useState(0);
    const [cart, setCart] = useState<Record<string, number>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isBuying, setIsBuying] = useState(false);

    // Track initialization to prevent state resets
    const componentInitialized = useRef(false);
    
    useEffect(() => {
        if (!componentInitialized.current) {
            console.log('ShopOwner component mounted');
            componentInitialized.current = true;
        }
    }, []);

    // Load marks when selectedGroup changes
    useEffect(() => {
        if (selectedGroup && !isSettingsLoading) {
            setIsLoading(true);
            apiService.getMarksForGroup(selectedGroup).then(data => {
                setMarks(data.gameMarks);
            }).catch(err => showToast(err.message, 'error'))
            .finally(() => setIsLoading(false));
        }
    }, [selectedGroup, isSettingsLoading, showToast]);

    if (isSettingsLoading || (!settings && isLoading)) return <LoadingSpinner />;
    if (!settings) return <div className="card">Could not load shop settings.</div>;

    const skillCards = settings.skillCards;
    const totalCost = useMemo(() => {
        return Object.entries(cart).reduce((sum, [itemName, quantity]) => {
            const price = (skillCards as Record<string, number>)[itemName] ?? 0;
            const qty = Number(quantity) || 0;
            return sum + (price * qty);
        }, 0);
    }, [cart, skillCards]);

    // Memoize handlers to prevent unnecessary re-renders
    const handleQuantityChange = useCallback((item: string, delta: number) => {
        setCart(prev => {
            const newQuantity = (prev[item] || 0) + delta;
            if (newQuantity <= 0) {
                const { [item]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [item]: newQuantity };
        });
    }, []);
    
    const handleBuy = useCallback(async (e: React.MouseEvent) => {
        e.preventDefault();
        if (totalCost === 0) {
            showToast('Cart is empty.', 'info');
            return;
        }
        setIsBuying(true);
        try {
            await apiService.updateMarks([{ 
                groupName: selectedGroup, 
                markType: 'game', 
                change: -totalCost, 
                reason: 'Shop purchase',
                ecName: user?.name || 'Unknown EC',
                ecGroup: user?.ecGroup || 'Unknown Group'
            }]);
            showToast(`Purchase successful for ${totalCost} marks!`, 'success');
            setCart({});
            // Refresh marks after purchase
            const data = await apiService.getMarksForGroup(selectedGroup);
            setMarks(data.gameMarks);
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Purchase failed', 'error');
        } finally {
            setIsBuying(false);
        }
    }, [selectedGroup, totalCost, showToast]);

    return (
        <div className="card">
            <h2>商店老闆</h2>
            <div className="form-group">
                <label htmlFor="shop-group-select">Select Group</label>
                <select id="shop-group-select" value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)} className="select">
                    {ALL_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
            </div>
            <div className="info-box">
                {selectedGroup} Marks: <span>{isLoading ? '...' : marks}</span>
            </div>
            <div>
                {Object.entries(skillCards).map(([name, price]) => (
                    <div className="shop-item" key={name}>
                        <div className="item-details">
                            <div className="name">{name}</div>
                            <div className="price">{price} Marks</div>
                        </div>
                        <div className="quantity-control">
                            <button 
                                id={`decrease-${name.replace(/\s+/g, '-').toLowerCase()}`}
                                name={`decrease-${name}`}
                                type="button"
                                onClick={() => handleQuantityChange(name, -1)}
                                className="quantity-btn"
                            >
                                -
                            </button>
                            <span id={`quantity-${name.replace(/\s+/g, '-').toLowerCase()}`}>{cart[name] || 0}</span>
                            <button 
                                id={`increase-${name.replace(/\s+/g, '-').toLowerCase()}`}
                                name={`increase-${name}`}
                                type="button"
                                onClick={() => handleQuantityChange(name, 1)}
                                className="quantity-btn"
                            >
                                +
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="info-box" style={{marginTop: '1.5rem'}}>
                Total Cost: <span>{totalCost}</span>
            </div>
            <button 
                type="button"
                onClick={handleBuy} 
                disabled={isBuying || totalCost === 0} 
                className="btn btn-success"
            >
                {isBuying ? 'Processing...' : 'Buy'}
            </button>
        </div>
    );
});


// ============================================================================
// ERROR BOUNDARY
// ============================================================================

const ErrorBoundary = ({ children }: { children: ReactNode }) => {
    const [hasError, setHasError] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        const handleError = (event: ErrorEvent) => {
            console.error('ErrorBoundary caught an error:', event.error);
            setError(event.error);
            setHasError(true);
        };

        window.addEventListener('error', handleError);
        return () => window.removeEventListener('error', handleError);
    }, []);

    if (hasError) {
        return (
            <div className="card" style={{margin: '2rem', padding: '2rem', backgroundColor: '#fee', border: '1px solid #fcc'}}>
                <h2>Something went wrong</h2>
                <details style={{whiteSpace: 'pre-wrap', fontSize: '0.9em', marginTop: '1rem'}}>
                    <summary>Error Details</summary>
                    {error?.toString()}
                    {error?.stack}
                </details>
                <button 
                    onClick={() => {
                        setHasError(false);
                        setError(null);
                    }}
                    style={{marginTop: '1rem', padding: '0.5rem 1rem', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px'}}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return <>{children}</>;
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

const Dashboard = lazy(() => import('./AdminDashboard.tsx').then(m => ({ default: m.Dashboard })));
const Admin = lazy(() => import('./AdminDashboard.tsx').then(m => ({ default: m.Admin })));

const App = () => {
    const [user, setUser] = useState<IUser | null>(null);
    const [page, setPageState] = useState<Page>('APP');
    const [toasts, setToasts] = useState<{ id: number, message: string, type: 'success' | 'error' | 'info' }[]>([]);
    const [toastCounter, setToastCounter] = useState(0);
    
    // Load settings at the app level to prevent multiple API calls
    const [settings, setSettings] = useState<Settings | null>(null);
    const [isSettingsLoading, setIsSettingsLoading] = useState(false);
    const hasLoadedSettings = useRef(false);

    const route = useCallback((path: string) => {
        console.log(`Route function called with path: ${path}, current user role: ${user?.role}, current page: ${page}`);
        
        if (path === '/admin') {
            if (!user || user.role !== 'Admin') {
                console.log('Setting user to Admin for admin page');
                setUser({ name: 'Admin', ecGroup: '藍組', role: 'Admin' });
            }
            console.log('Setting page to ADMIN');
            setPageState('ADMIN');
        } else if (path === '/dashboard') {
             if (!user || user.role !== 'Admin') {
                console.log('Setting user to Admin for dashboard page');
                setUser({ name: 'Admin', ecGroup: '藍組', role: 'Admin' });
            }
            console.log('Setting page to DASHBOARD');
            setPageState('DASHBOARD');
        } else {
            console.log('Setting page to APP');
            setPageState('APP');
        }
    }, [user, page]);

    useEffect(() => {
        const handlePopState = () => {
            console.log('PopState event triggered, pathname:', window.location.pathname);
            route(window.location.pathname);
        };
        
        console.log('Adding popstate event listener');
        window.addEventListener('popstate', handlePopState);
        console.log('Initial route call with pathname:', window.location.pathname);
        route(window.location.pathname); // Initial route

        return () => {
            console.log('Removing popstate event listener');
            window.removeEventListener('popstate', handlePopState);
        };
    }, [route]);
    
    // Load settings once at app level
    useEffect(() => {
        if (!hasLoadedSettings.current) {
            hasLoadedSettings.current = true;
            setIsSettingsLoading(true);
            apiService.getSettings().then(s => {
                setSettings(s);
            }).catch(err => {
                console.error('Failed to load settings:', err);
            }).finally(() => {
                setIsSettingsLoading(false);
            });
        }
    }, []);
    
    const setPage = useCallback((page: Page, url: string) => {
        window.history.pushState({}, '', url);
        route(url);
    }, [route]);

    const dismissToast = useCallback((id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const login = useCallback((user: IUser) => {
        setUser(user);
        setPage('APP', '/');
    }, [setPage]);

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
        const newId = toastCounter + 1;
        setToastCounter(newId);
        
        setToasts(prev => {
            // Keep only the last 5 toasts to prevent memory issues
            const newToasts = [...prev, { id: newId, message, type }];
            return newToasts.slice(-5);
        });
        
        // Auto-dismiss toasts after 5 seconds (except errors which stay longer)
        const dismissDelay = type === 'error' ? 8000 : 5000;
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== newId));
        }, dismissDelay);
        
        return newId;
    }, [toastCounter]);

    // Memoize the role component map to prevent component recreation
    const roleComponentMap = useMemo(() => ({
        '跟組EC': <FollowGroupEC />,
        'Hold Game EC': <HoldGameEC />,
        '商店老闆': <ShopOwner />,
        'Admin': <Dashboard />, // Admin defaults to dashboard
    }), []);

    // Memoize the page content to prevent unnecessary re-renders
    const pageContent = useMemo(() => {
        if (!user) return null;
        
        switch (page) {
            case 'APP': 
                return roleComponentMap[user.role];
            case 'DASHBOARD': 
                return user.role === 'Admin' ? <Dashboard /> : <AccessDenied />;
            case 'ADMIN': 
                return user.role === 'Admin' ? <Admin /> : <AccessDenied />;
            default: 
                return null;
        }
    }, [user, page, roleComponentMap]);

    const renderContent = () => {
        if (!user) return <Login />;
        
        return (
            <Suspense fallback={<div className="card"><LoadingSpinner/></div>}>
                {pageContent}
            </Suspense>
        );
    };


    
    // Memoize the context value to prevent unnecessary re-renders
    const contextValue = useMemo(() => ({
        user, login, page, setPage, showToast, settings, isSettingsLoading
    }), [user, login, page, setPage, showToast, settings, isSettingsLoading]);

    return (
        <AppContext.Provider value={contextValue}>
           <div style={{position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
             {toasts.map(toast => {
               const { id, ...toastProps } = toast;
               return <Toast key={id} {...toastProps} onDismiss={() => dismissToast(id)} />;
             })}
           </div>
           <div className="app-container">
             <Header />
             {renderContent()}
           </div>
        </AppContext.Provider>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(
    <ErrorBoundary>
        <App />
    </ErrorBoundary>
);