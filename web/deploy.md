# Website Deployment Guide

## 🚀 Quick Deploy Options

### Option 1: Netlify (Recommended - Easiest)
1. Go to [netlify.com](https://netlify.com)
2. Sign up with GitHub account
3. Drag & drop your `dist` folder from the web directory
4. Your site is live instantly!

### Option 2: Vercel (Best for React)
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub account
3. Import your repository
4. Deploy automatically

### Option 3: GitHub Pages (Free)
1. Push your code to GitHub
2. Go to repository Settings > Pages
3. Select source branch (main/master)
4. Deploy automatically

## 🔧 Before Deploying

1. **Build your project:**
   ```bash
   npm run build
   ```

2. **Your built files are in the `dist` folder**

3. **Upload the entire `dist` folder contents** (not the folder itself)

## 🌐 Custom Domain (Optional)

After deployment, you can:
- Add a custom domain in your hosting service
- Set up automatic HTTPS
- Configure redirects if needed

## 📱 Testing

After deployment:
- Test all game functions
- Verify API calls work
- Check mobile responsiveness

## 🚨 Important Notes

- **Backend Required**: Your frontend needs the backend API running
- **Database**: PostgreSQL database must be accessible
- **Environment Variables**: Set up any required API keys

## 🔗 Backend Deployment

For the backend, consider:
- **Railway**: Easy PostgreSQL + Node.js hosting
- **Render**: Free tier with good performance
- **Heroku**: Traditional but reliable option
