# Frontend Integration Guide

This guide explains how to integrate the existing React frontend with the new backend API service.

## Overview

The frontend currently uses a `MockDB` class that simulates database operations. To connect to the real backend, you'll need to replace these mock calls with actual HTTP requests to the API endpoints.

## Required Changes

### 1. Update API Base URL

First, add the backend API base URL to your frontend configuration:

```typescript
// In your frontend config or constants file
export const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.com/api' 
  : 'http://localhost:3001/api';
```

### 2. Replace MockDB with API Service

Create a new API service class to replace the `MockDB`:

```typescript
// src/services/api.service.ts
export class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Get all marks
  async getAllMarks() {
    return this.request<{ [key: string]: { gameMarks: number; flagMarks: number } }>('/marks');
  }

  // Get marks for specific group
  async getMarksForGroup(groupName: string) {
    return this.request<{ gameMarks: number; flagMarks: number }>(`/marks/${groupName}`);
  }

  // Update marks
  async updateMarks(updates: Array<{
    groupName: string;
    markType: 'game' | 'flag';
    change: number;
    reason: string;
  }>) {
    return this.request('/marks/update', {
      method: 'POST',
      body: JSON.stringify({ updates }),
    });
  }

  // Get settings
  async getSettings() {
    return this.request('/settings');
  }

  // Update settings
  async updateSettings(settings: any) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  // Get logs
  async getLogs(limit: number = 50) {
    return this.request<{ logs: string[] }>(`/logs?limit=${limit}`);
  }
}
```

### 3. Update Frontend Components

Replace the `MockDB` usage in your components:

```typescript
// Before (using MockDB)
import { db } from './index';

// After (using API service)
import { ApiService } from './services/api.service';

const apiService = new ApiService(API_BASE_URL);

// Replace db.getAllMarks() with:
const marks = await apiService.getAllMarks();

// Replace db.updateGameMarks() with:
await apiService.updateMarks([{
  groupName: '藍1',
  markType: 'game',
  change: 100,
  reason: '搶分Game win'
}]);
```

### 4. Update Context Provider

Update your app context to use the API service:

```typescript
// In your AppContext or similar
const [marks, setMarks] = useState<{ [key: string]: { gameMarks: number; flagMarks: number } }>({});

const refreshMarks = async () => {
  try {
    const newMarks = await apiService.getAllMarks();
    setMarks(newMarks);
  } catch (error) {
    console.error('Failed to fetch marks:', error);
    showToast('Failed to fetch marks', 'error');
  }
};

// Use refreshMarks() instead of db.getAllMarks()
```

### 5. Error Handling

Add proper error handling for API calls:

```typescript
const handleGameResult = async (winningGroup: string, losingGroup: string, isResign: boolean) => {
  try {
    const points = isResign ? 50 : 100;
    
    await apiService.updateMarks([
      {
        groupName: winningGroup,
        markType: 'game',
        change: points,
        reason: `搶分Game win vs ${losingGroup}${isResign ? ' (resign)' : ''}`
      },
      {
        groupName: losingGroup,
        markType: 'game',
        change: -points,
        reason: `搶分Game loss vs ${winningGroup}${isResign ? ' (resign)' : ''}`
      }
    ]);

    showToast(`${winningGroup} gained ${points} points!`, 'success');
    refreshMarks(); // Refresh the display
  } catch (error) {
    console.error('Failed to update marks:', error);
    showToast('Failed to update marks', 'error');
  }
};
```

## Complete Integration Example

Here's a complete example of how to update a component:

```typescript
// Before: Using MockDB
const GameComponent = () => {
  const [marks, setMarks] = useState({});

  useEffect(() => {
    const loadMarks = async () => {
      const allMarks = await db.getAllMarks();
      setMarks(allMarks);
    };
    loadMarks();
  }, []);

  const handleWin = async (group: string) => {
    await db.updateGameMarks(group, 100, 'Game win');
    // Reload marks
    const allMarks = await db.getAllMarks();
    setMarks(allMarks);
  };

  // ... rest of component
};

// After: Using API Service
const GameComponent = () => {
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(false);

  const loadMarks = async () => {
    try {
      setLoading(true);
      const allMarks = await apiService.getAllMarks();
      setMarks(allMarks);
    } catch (error) {
      showToast('Failed to load marks', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarks();
  }, []);

  const handleWin = async (group: string) => {
    try {
      await apiService.updateMarks([{
        groupName: group,
        markType: 'game',
        change: 100,
        reason: 'Game win'
      }]);
      
      showToast(`${group} gained 100 points!`, 'success');
      await loadMarks(); // Refresh marks
    } catch (error) {
      showToast('Failed to update marks', 'error');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  // ... rest of component
};
```

## Testing the Integration

1. **Start the backend service** (see backend README)
2. **Update your frontend** with the API service
3. **Test the connection** by checking the browser's Network tab
4. **Verify data persistence** by refreshing the page

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure the backend CORS configuration includes your frontend URL
2. **Connection Refused**: Check if the backend is running on the correct port
3. **Database Errors**: Verify the database is running and accessible
4. **Type Errors**: Ensure the API response types match your frontend expectations

### Debug Tips

- Use browser DevTools Network tab to inspect API calls
- Check backend console for error logs
- Verify API endpoints with tools like Postman or curl
- Test database connection separately

## Performance Considerations

1. **Caching**: Consider caching frequently accessed data like settings
2. **Optimistic Updates**: Update UI immediately, then sync with backend
3. **Batch Operations**: Group multiple mark updates into single API calls
4. **Error Recovery**: Implement retry logic for failed requests

## Security Notes

- The current backend has basic rate limiting
- Consider adding authentication for production use
- Validate all user inputs on both frontend and backend
- Use HTTPS in production environments

