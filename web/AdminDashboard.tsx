import React, { useState, useEffect, useContext, useRef } from 'react';
import { apiService, AppContext, LoadingSpinner, BACKEND_BASE_URL } from './index.tsx';
import type { Settings } from './index.tsx';

// Enhanced log display interface
interface EnhancedLog {
  id: number;
  timestamp: string;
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

// ErrorBoundary is imported from the main index.tsx file

// ============================================================================
// BACKEND HEALTH CHECK COMPONENT
// ============================================================================

const BackendHealthCheck = () => {
    const [healthStatus, setHealthStatus] = useState<'checking' | 'healthy' | 'unhealthy'>('checking');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const checkHealth = async () => {
            try {
                console.log('BackendHealthCheck: Checking backend health...');
                const response = await fetch(`${BACKEND_BASE_URL}/health`);
                console.log('BackendHealthCheck: Response status:', response.status);
                
                if (response.ok) {
                    setHealthStatus('healthy');
                    setError(null);
                    console.log('BackendHealthCheck: Backend is healthy');
                } else {
                    setHealthStatus('unhealthy');
                    setError(`Backend responded with status: ${response.status}`);
                    console.log('BackendHealthCheck: Backend unhealthy, status:', response.status);
                }
            } catch (err) {
                setHealthStatus('unhealthy');
                const errorMsg = err instanceof Error ? err.message : 'Failed to connect to backend';
                setError(errorMsg);
                console.error('BackendHealthCheck: Connection failed:', errorMsg);
            }
        };

        checkHealth();
        const interval = setInterval(checkHealth, 10000); // Check every 10 seconds
        return () => clearInterval(interval);
    }, []);

    if (healthStatus === 'checking') {
        return (
            <div className="card" style={{ border: '2px solid orange' }}>
                <h3>🔍 Checking Backend Connection...</h3>
                <p>Verifying connection to {BACKEND_BASE_URL}</p>
            </div>
        );
    }

    if (healthStatus === 'unhealthy') {
        return (
            <div className="card" style={{ border: '2px solid red' }}>
                <h3>❌ Backend Connection Failed</h3>
                <p><strong>Error:</strong> {error}</p>
                <p><strong>Backend URL:</strong> {BACKEND_BASE_URL}</p>
                <p>Please ensure the backend server is running and accessible.</p>
                <button 
                    type="button"
                    onClick={() => window.location.reload()} 
                    className="btn btn-primary"
                    style={{ marginTop: '1rem' }}
                >
                    Retry Connection
                </button>
            </div>
        );
    }

    return (
        <div className="card" style={{ border: '2px solid green' }}>
            <h3>✅ Backend Connection Healthy</h3>
            <p>Successfully connected to {BACKEND_BASE_URL}</p>
        </div>
    );
};

// ============================================================================
// DASHBOARD & ADMIN PAGES
// ============================================================================

export const Dashboard = () => {
    const { showToast } = useContext(AppContext);
    const [allMarks, setAllMarks] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const data = await apiService.getAllMarks();
            setAllMarks(data);
        } catch (error) {
            console.error('Dashboard fetch error:', error);
            showToast(error instanceof Error ? error.message : 'Failed to fetch leaderboard data', 'error');
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        fetchData();
    }, []);

    if (isLoading) return <div className="card"><LoadingSpinner/></div>

    if (!allMarks) {
        return <div className="card"><h2>Leaderboards</h2><p>Could not load data.</p></div>
    }

    const gameMarksLeaderboard = Object.entries(allMarks).map(([grp, data]) => ({ grp, score: (data as any).gameMarks }))
        .sort((a, b) => b.score - a.score);
        
    const flagMarksLeaderboard = Object.entries(allMarks).map(([grp, data]) => ({ grp, score: (data as any).flagMarks }))
        .sort((a, b) => b.score - a.score);
        
    const Leaderboard = ({ title, data }: { title: string, data: { grp: string, score: number }[] }) => (
        <div className="card">
            <h2>{title}</h2>
            <ul className="leaderboard">
                {data.map(({ grp, score }, index) => (
                    <li key={grp}>
                        <span className="rank">#{index + 1}</span>
                        <span className="grp">{grp}</span>
                        <span className="score">{score}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
    
    return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
            <button 
                type="button"
                className="btn btn-secondary" 
                onClick={fetchData} 
                disabled={isLoading}
            >
                {isLoading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Leaderboard title="Game Marks Leaderboard" data={gameMarksLeaderboard} />
            <Leaderboard title="Flag Marks Leaderboard" data={flagMarksLeaderboard} />
        </div>
    );
};

export const Admin = () => {
    const { showToast } = useContext(AppContext);
    const [logs, setLogs] = useState<EnhancedLog[]>([]);
    const [settings, setSettings] = useState<Settings | null>(null);
    const [settingsText, setSettingsText] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const logViewRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                console.log('Admin: Fetching logs and settings...');
                
                // Try to fetch logs first
                let logsData = [];
                try {
                    logsData = await apiService.getLogs();
                    console.log('Admin: Logs fetched successfully:', logsData);
                } catch (logError) {
                    console.warn('Admin: Failed to fetch logs, using empty array:', logError);
                    logsData = [];
                }
                
                // Try to fetch settings
                let settingsData = null;
                try {
                    settingsData = await apiService.getSettings();
                    console.log('Admin: Settings fetched successfully:', settingsData);
                } catch (settingsError) {
                    console.warn('Admin: Failed to fetch settings:', settingsError);
                    // Use default settings if API fails
                    settingsData = {
                        flagVenues: { "Default Venue": 100 },
                        games: { "Default Game": 50 },
                        skillCards: { "Default Card": 25 }
                    };
                }
                
                setLogs(logsData);
                setSettings(settingsData);
                setSettingsText(JSON.stringify(settingsData, null, 2));
                
                console.log('Admin: Data processed successfully');
            } catch (error) {
                console.error('Admin: Unexpected error:', error);
                const errorMessage = error instanceof Error ? error.message : 'Failed to load admin data';
                setError(errorMessage);
                showToast(errorMessage, 'error');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();

        // Refresh logs less frequently to avoid rate limiting
        const interval = setInterval(async () => {
            try {
                const newLogs = await apiService.getLogs();
                setLogs(newLogs);
            } catch (error) {
                // Check if it's a rate limit error
                if (error instanceof Error && error.message.includes('Too many requests')) {
                    console.warn("Rate limit hit, logs refresh paused temporarily");
                    // Don't log this as an error since it's expected
                } else {
                    console.error("Failed to refresh logs:", error);
                }
            }
        }, 30000); // Changed from 5 seconds to 30 seconds

        return () => clearInterval(interval);
    }, []);
    
    useEffect(() => {
      if (logViewRef.current) {
        logViewRef.current.scrollTop = 0;
      }
    }, [logs]);

    const handleSave = async () => {
        let parsedSettings;
        try {
            parsedSettings = JSON.parse(settingsText);
        } catch (error) {
            showToast('Invalid JSON format in settings.', 'error');
            return;
        }

        setIsSaving(true);
        try {
            await apiService.updateSettings(parsedSettings);
            setSettings(parsedSettings);
            showToast('Settings saved successfully!', 'success');
        } catch (error) {
            showToast(error instanceof Error ? error.message : 'Failed to save settings', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="card"><LoadingSpinner/></div>
    
    if (error) {
        return (
            <div className="card" style={{ color: 'red' }}>
                <h2>Error Loading Admin Data</h2>
                <p>{error}</p>
                <p>Please check that the backend server is running at {BACKEND_BASE_URL}</p>
                <button 
                    type="button"
                    onClick={() => window.location.reload()} 
                    className="btn btn-primary"
                    style={{ marginTop: '1rem' }}
                >
                    Retry
                </button>
            </div>
        );
    }
    
    return (
         <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
            <BackendHealthCheck />
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2>Activity Log (Real-time)</h2>
                    <button 
                        type="button"
                        onClick={async () => {
                            try {
                                const newLogs = await apiService.getLogs();
                                setLogs(newLogs);
                                showToast('Logs refreshed successfully!', 'success');
                            } catch (error) {
                                if (error instanceof Error && error.message.includes('Too many requests')) {
                                    showToast('Rate limit hit, please wait before refreshing again', 'error');
                                } else {
                                    showToast('Failed to refresh logs', 'error');
                                }
                            }
                        }}
                        className="btn btn-secondary"
                        style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                    >
                        🔄 Refresh Logs
                    </button>
                </div>
                <div className="log-view" ref={logViewRef}>
                    {logs.length === 0 ? (
                        <p style={{ color: 'var(--font-color-muted)' }}>No activity logs available</p>
                    ) : (
                        logs.map((log) => (
                            <div key={log.id} className="log-entry" style={{ 
                                padding: '0.5rem', 
                                borderBottom: '1px solid var(--border-color)', 
                                marginBottom: '0.5rem' 
                            }}>
                                <div style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>
                                    [{new Date(log.timestamp).toLocaleTimeString()}] {log.message}
                                </div>
                                {log.ec_name && (
                                    <div style={{ fontSize: '0.9rem', color: 'var(--font-color-muted)' }}>
                                        👤 EC: {log.ec_name} ({log.ec_group})
                                    </div>
                                )}
                                {log.winning_group && (
                                    <div style={{ fontSize: '0.9rem', color: 'var(--success-color)' }}>
                                        🏆 Winner: {log.winning_group}
                                    </div>
                                )}
                                {log.game_name && (
                                    <div style={{ fontSize: '0.9rem', color: 'var(--info-color)' }}>
                                        🎮 Game: {log.game_name}
                                    </div>
                                )}
                                {log.venue_name && (
                                    <div style={{ fontSize: '0.9rem', color: 'var(--warning-color)' }}>
                                        🏟️ Venue: {log.venue_name}
                                    </div>
                                )}
                                {log.marks_changed && (
                                    <div style={{ fontSize: '0.9rem', color: log.marks_changed > 0 ? 'var(--success-color)' : 'var(--error-color)' }}>
                                        💰 Marks: {log.marks_changed > 0 ? '+' : ''}{log.marks_changed}
                                    </div>
                                )}

                            </div>
                        ))
                    )}
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--font-color-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                    💡 Logs auto-refresh every 30 seconds. Use the refresh button for immediate updates.
                </p>
            </div>
            <div className="card">
                <h2>Manage Settings</h2>
                <p style={{color: 'var(--font-color-muted)', marginBottom: '1rem'}}>
                    Modify the settings JSON below and click save.
                </p>
                <textarea
                    className="settings-editor"
                    value={settingsText}
                    onChange={(e) => setSettingsText(e.target.value)}
                    rows={15}
                />
                <button 
                    type="button"
                    className="btn btn-primary" 
                    onClick={handleSave} 
                    disabled={isSaving} 
                    style={{marginTop: '1rem'}}
                >
                    {isSaving ? 'Saving...' : 'Save All Settings'}
                </button>
            </div>
        </div>
    );
};

// ErrorBoundary is now defined in the main index.tsx file