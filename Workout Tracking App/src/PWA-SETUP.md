# PWA Setup & Deployment Guide

Your Workout Tracker app is now configured as a Progressive Web App (PWA)! Here's how to deploy and install it on your iPhone.

## ✅ What's Been Added

1. **manifest.json** - App metadata, name, and icon configuration
2. **service-worker.js** - Enables offline functionality and caching
3. **PWA registration** - Automatically registers the service worker
4. **App icon** - SVG dumbbell icon (you can customize this)

## 📱 Deploy to Vercel (Recommended - 5 minutes)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit - Workout Tracker PWA"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/workout-tracker.git
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub (free)
3. Click "Add New Project"
4. Import your GitHub repository
5. Click "Deploy" (Vercel auto-detects Vite/React settings)
6. Wait 1-2 minutes for deployment
7. You'll get a URL like: `https://workout-tracker-xyz.vercel.app`

### Step 3: Optional - Add Custom Domain
- In Vercel dashboard → Settings → Domains
- Add your own domain (e.g., `myworkouts.com`)

## 📱 Install on iPhone

1. **Open Safari** on your iPhone
2. **Navigate to your deployed URL**
3. **Tap the Share button** (square with arrow pointing up)
4. **Scroll down and tap "Add to Home Screen"**
5. **Edit the name** if you want (default: "Workout Tracker")
6. **Tap "Add"**

The app will now appear on your home screen like a native app!

## 🎨 Customize App Icon (Optional)

The current icon is a simple black dumbbell. To customize:

1. Create PNG icons:
   - **192x192px** - Save as `/public/icon-192.png`
   - **512x512px** - Save as `/public/icon-512.png`

2. Use online tools:
   - [Favicon.io](https://favicon.io/) - Generate from text/image
   - [RealFaviconGenerator](https://realfavicongenerator.net/) - Full PWA icon set

3. Replace the SVG or add PNGs to `/public/` folder

## 🚀 Alternative Deployment Options

### Netlify
1. Go to [netlify.com](https://netlify.com)
2. Drag & drop your project folder
3. Or connect GitHub repo for auto-deploys

### Cloudflare Pages
1. Go to [pages.cloudflare.com](https://pages.cloudflare.com)
2. Connect GitHub repository
3. Build settings: Framework preset = Vite

## ✨ PWA Features Now Available

- **📴 Offline Support** - Works without internet after first visit
- **🏠 Home Screen Install** - Looks and feels like a native app
- **⚡ Fast Loading** - Cached resources load instantly
- **💾 Data Persistence** - All workout data saved locally

## 🔧 Updating Your App

When you make changes:
1. Push to GitHub
2. Vercel/Netlify automatically redeploys
3. Users get updates on next visit
4. Service worker caches new version

## 📝 Notes for iOS

- PWAs work best in **Safari** on iOS
- Users must add to home screen for full experience
- Data persists in localStorage (survives updates)
- No App Store approval needed!

## ⚠️ Important

- Your data is stored **locally on your device**
- Clearing browser/app data will delete workouts
- Export CSV regularly as backup
- Consider cloud backup for production use

## 🆘 Troubleshooting

**Icon not showing?**
- Clear Safari cache
- Remove app from home screen and re-add
- Check PNG files are in `/public/` folder

**App not working offline?**
- First visit requires internet connection
- Service worker needs initial cache
- Check browser console for errors

**Updates not appearing?**
- Close app completely
- Reopen after a few minutes
- Service worker checks for updates on launch

---

Need help? The app is ready to deploy right now! Just push to GitHub and connect to Vercel. 🚀
