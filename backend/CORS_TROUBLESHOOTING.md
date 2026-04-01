# CORS Troubleshooting Guide

## Current Status
The CORS error is still occurring, which means we need to deploy the updated backend code and ensure proper configuration.

## Immediate Steps to Fix

### Step 1: Deploy the Updated Backend Code

1. **Commit and push your changes** to your repository
2. **Deploy to Render.com** - this will trigger an automatic deployment
3. **Wait for deployment to complete** (usually 2-5 minutes)

### Step 2: Set Environment Variables in Render.com

1. **Go to your Render.com dashboard**
2. **Navigate to your backend service** (`hesheng-backend`)
3. **Click on "Environment"** in the left sidebar
4. **Add the following environment variables**:

```
CORS_ORIGIN=https://ws-activity.onrender.com
NODE_ENV=production
```

5. **Click "Save Changes"**
6. **Redeploy the service** (this will restart with the new environment variables)

### Step 3: Test the Fix

1. **Test the health endpoint** first:
   ```
   https://hesheng-backend.onrender.com/health
   ```
   
   You should see a response like:
   ```json
   {
     "status": "ok",
     "timestamp": "2025-01-23T...",
     "service": "和聲揸fit人 Backend API",
     "cors": {
       "origin": "https://ws-activity.onrender.com",
       "allowedOrigins": ["https://ws-activity.onrender.com", "https://ws-activity.onrender.com/"]
     }
   }
   ```

2. **Test the settings endpoint**:
   ```
   https://hesheng-backend.onrender.com/api/settings
   ```

3. **Check your frontend** - the CORS error should be resolved

## Debugging Information

### What the Updated Code Does

1. **Enhanced CORS Logging**: The backend now logs detailed CORS information
2. **Temporary CORS Bypass**: Added a temporary bypass for debugging (will be removed in production)
3. **Flexible Origin Matching**: Handles both with and without trailing slashes
4. **Health Endpoint Enhancement**: Shows CORS configuration in the health check

### Check Backend Logs

After deployment, check your Render.com logs for:

```
🌐 CORS configuration: {
  corsOrigin: 'https://ws-activity.onrender.com',
  nodeEnv: 'production',
  allowedOrigins: ['https://ws-activity.onrender.com', 'https://ws-activity.onrender.com/']
}
```

And for individual requests:
```
🌐 CORS: Checking origin "https://ws-activity.onrender.com" against allowed origins: [...]
✅ CORS: Allowing origin "https://ws-activity.onrender.com"
```

### If CORS is Still Blocked

Look for:
```
🚫 CORS blocked origin: "https://ws-activity.onrender.com"
🚫 CORS allowed origins: [...]
```

## Alternative Solutions

### Option 1: Use Wildcard CORS (Temporary)

If the issue persists, you can temporarily allow all origins:

1. **Set the environment variable**:
   ```
   CORS_ORIGIN=*
   ```

2. **Update the CORS configuration** in `src/index.ts`:
   ```typescript
   origin: '*'
   ```

**⚠️ Warning**: This is less secure and should only be used temporarily for debugging.

### Option 2: Check for Render.com Specific Issues

1. **Verify the service is running**: Check Render.com dashboard for any deployment errors
2. **Check service logs**: Look for any startup errors or crashes
3. **Verify domain configuration**: Ensure the service URL is correct

### Option 3: Test with curl

Test the API directly to verify it's working:

```bash
curl -H "Origin: https://ws-activity.onrender.com" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://hesheng-backend.onrender.com/api/settings
```

## Common Issues and Solutions

### Issue 1: Environment Variables Not Set
**Symptoms**: CORS still blocked after deployment
**Solution**: Double-check environment variables in Render.com dashboard

### Issue 2: Service Not Restarted
**Symptoms**: Old configuration still active
**Solution**: Manually redeploy the service in Render.com

### Issue 3: Browser Cache
**Symptoms**: CORS error persists even after fix
**Solution**: Clear browser cache or test in incognito mode

### Issue 4: Wrong Service URL
**Symptoms**: 404 errors or connection refused
**Solution**: Verify the correct backend URL in your frontend configuration

## Next Steps

1. **Deploy the updated code**
2. **Set the environment variables**
3. **Test the health endpoint**
4. **Test the frontend**
5. **Remove the temporary CORS bypass** once everything is working

## Files Modified

- `src/index.ts` - Enhanced CORS configuration with debugging
- `env.example` - Added CORS_ORIGIN variable
- `CORS_TROUBLESHOOTING.md` - This troubleshooting guide

## Support

If the issue persists after following these steps:
1. Check the Render.com logs for any errors
2. Verify the environment variables are set correctly
3. Test the health endpoint to confirm the service is running
4. Check if there are any network or firewall issues 