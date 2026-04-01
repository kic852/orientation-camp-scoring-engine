# 🚀 Full-Stack Website Deployment Guide

## Overview
This guide will help you deploy your complete website (frontend + backend + database) to the public internet.

## 🎯 **Recommended: Railway (Easiest)**

### Step 1: Prepare Backend
1. **Push your code to GitHub** (if not already done)
2. **Ensure backend/railway.json exists** (already created)

### Step 2: Deploy Backend to Railway
1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will automatically detect it's a Node.js app
5. Add environment variables:
   ```
   NODE_ENV=production
   PORT=3001
   ```

### Step 3: Add PostgreSQL Database
1. In Railway dashboard, click "New" → "Database" → "PostgreSQL"
2. Railway will provide connection details
3. Add these environment variables to your backend service:
   ```
   DB_HOST=your-postgres-host.railway.app
   DB_PORT=5432
   DB_NAME=railway
   DB_USER=postgres
   DB_PASSWORD=your-generated-password
   ```

### Step 4: Deploy Frontend
**Option A: Railway (Same project)**
1. In Railway dashboard, click "New" → "Static Site"
2. Connect to your GitHub repo
3. Set build command: `npm run build`
4. Set output directory: `dist`

**Option B: Vercel (Recommended for React)**
1. Go to [vercel.com](https://vercel.com) and sign up
2. Import your GitHub repo
3. Vercel will auto-detect React + Vite
4. Set build command: `npm run build`
5. Set output directory: `dist`

### Step 5: Update Frontend API URL
After backend deployment, update your frontend API calls to use the Railway backend URL instead of `localhost:3001`.

## 🌐 **Alternative: Render**

### Step 1: Deploy Backend
1. Go to [render.com](https://render.com) and sign up
2. Click "New" → "Web Service"
3. Connect your GitHub repo
4. Set build command: `npm install && npm run build`
5. Set start command: `npm start`
6. Add environment variables (same as Railway)

### Step 2: Deploy PostgreSQL
1. Click "New" → "PostgreSQL"
2. Choose free plan
3. Copy connection details to backend environment variables

### Step 3: Deploy Frontend
1. Click "New" → "Static Site"
2. Connect your GitHub repo
3. Set build command: `npm run build`
4. Set output directory: `dist`

## 🔧 **Manual Steps Required**

### 1. Update Frontend API Configuration
After backend deployment, you'll need to update your frontend to point to the new backend URL:

```typescript
// In your frontend code, update API base URL
const API_BASE_URL = 'https://your-backend-url.railway.app';
// or
const API_BASE_URL = 'https://your-backend-url.onrender.com';
```

### 2. Environment Variables
Ensure your backend has these production environment variables:
- `NODE_ENV=production`
- `PORT=3001`
- Database connection details
- Any API keys or secrets

### 3. CORS Configuration
Your backend needs to allow requests from your frontend domain:

```typescript
// In backend/src/index.ts
app.use(cors({
  origin: ['https://your-frontend-domain.vercel.app', 'https://your-frontend-domain.netlify.app'],
  credentials: true
}));
```

## 📊 **Cost Comparison**

| Platform | Free Tier | Paid Plans | Best For |
|----------|-----------|------------|----------|
| **Railway** | $5 credit/month | $5-20/month | Full-stack, easy setup |
| **Render** | 512MB RAM, sleeps after 15min | $7-25/month | Full-stack, good free tier |
| **Vercel** | Unlimited static sites | $20/month | Frontend, excellent React support |
| **Netlify** | 100GB bandwidth/month | $19/month | Frontend, good free tier |

## 🚨 **Important Notes**

1. **Free tiers have limitations**:
   - Railway: $5 credit/month
   - Render: Sleeps after inactivity
   - Vercel: Excellent for frontend, limited backend

2. **Database persistence**: Free tiers may have data retention limits

3. **Custom domains**: Available on paid plans

4. **SSL certificates**: Automatically provided by all platforms

## 🎉 **Next Steps**

1. Choose your preferred platform (Railway recommended)
2. Follow the step-by-step guide above
3. Update your frontend API configuration
4. Test your deployed application
5. Set up custom domain (optional)

## 🆘 **Need Help?**

- **Railway**: [docs.railway.app](https://docs.railway.app)
- **Render**: [render.com/docs](https://render.com/docs)
- **Vercel**: [vercel.com/docs](https://vercel.com/docs)
- **Netlify**: [docs.netlify.com](https://docs.netlify.com)
