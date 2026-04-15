# 🚀 Deployment Guide - Game Keys Market

## Quick Start (Local)

### Windows
```bash
# Just double-click
start.bat
```

### Mac/Linux
```bash
# Make script executable
chmod +x start.sh

# Run
./start.sh
```

Or manually:
```bash
cd backend
npm install
npm start
```

---

## 📦 Deploy to Heroku (Free)

### Prerequisites
- Heroku account (free at heroku.com)
- Git installed
- Heroku CLI installed

### Steps

1. **Create Heroku App**
```bash
heroku login
heroku create game-keys-market
```

2. **Push to Heroku**
```bash
git push heroku main
```

3. **Set Environment Variables**
```bash
heroku config:set JWT_SECRET="your-production-secret"
heroku config:set NODE_ENV="production"
```

4. **View Logs**
```bash
heroku logs --tail
```

---

## 🐳 Deploy with Docker

### Local Docker
```bash
docker build -t game-keys-market .
docker run -p 3000:3000 game-keys-market
```

### Docker Compose
```bash
docker-compose up
```

---

## ☁️ Deploy to AWS (Free tier)

### Using Elastic Beanstalk
```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p node.js-18 game-keys-market
eb create game-keys-env

# Deploy
eb deploy
```

---

## 🚀 Deploy to Vercel (Frontend Only)

Since Vercel doesn't support Node.js backend, use:
1. Deploy backend to Heroku/AWS
2. Deploy frontend to Vercel

**Frontend on Vercel:**
```bash
npm install -g vercel
cd frontend
vercel
```

Or import from GitHub at vercel.com

---

## 🌐 Deploy to Railway (Recommended - Free & Easy)

### Easy Steps
1. Go to railway.app
2. Sign in with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Select your repository
6. Add environment variables:
   - JWT_SECRET
   - NODE_ENV=production
7. Deploy!

---

## 📝 Environment Variables for Production

Set these on your hosting platform:

```
NODE_ENV=production
PORT=3000
JWT_SECRET=<generate-strong-secret>
CORS_ORIGIN=https://yourdomain.com
DATABASE_PATH=../database/gamekeys.db
```

### Generate Strong Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## ✅ Pre-Deployment Checklist

- [ ] Change JWT_SECRET in production
- [ ] Set NODE_ENV=production
- [ ] Test locally: `npm start`
- [ ] Commit all changes: `git add . && git commit -m "Ready for deploy"`
- [ ] Push to GitHub: `git push origin main`
- [ ] Check CI/CD pipeline passes
- [ ] Test production endpoint
- [ ] Monitor logs for errors

---

## 🔐 Security Checklist

- [ ] JWT_SECRET is strong (32+ chars)
- [ ] No .env file in repository
- [ ] CORS is restricted (not *)
- [ ] HTTPS enabled on domain
- [ ] Database backups enabled
- [ ] Rate limiting configured
- [ ] Input validation done
- [ ] CORS headers set correctly

---

## 📊 Monitoring

### Heroku
```bash
heroku logs --tail
heroku metrics
```

### Railway
Visit dashboard.railway.app

### AWS
CloudWatch Logs

---

## 🔄 Continuous Deployment

GitHub Actions already configured in `.github/workflows/deploy.yml`

Push to main branch → Auto deploy!

---

## Troubleshooting

### "Port already in use"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <number> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

### Database error
```bash
# Delete and recreate
rm database/gamekeys.db
npm start  # Will recreate
```

### npm not found
Install Node.js from nodejs.org

---

## Support

Issues? Check:
1. README.md
2. QUICKSTART.md
3. Console logs
4. GitHub issues

---

**Ready to deploy!** 🎉