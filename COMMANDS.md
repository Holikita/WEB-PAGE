# 💡 Commands Cheat Sheet

## 🎯 Quick Start

```bash
# Windows (One-click)
start.bat

# Mac/Linux (One-click)
./start.sh
```

---

## 💻 Development Commands

```bash
# Install dependencies (first time only)
cd backend
npm install

# Start server
npm start

# Auto-reload on changes (requires nodemon)
npm run dev

# Check Node version
node --version

# Check npm version  
npm --version
```

---

## 🚀 Deployment Commands

```bash
# Docker
docker build -t game-keys-market .
docker run -p 3000:3000 game-keys-market

# Docker Compose
docker-compose up

# Deploy to Heroku
heroku create game-keys-market
git push heroku main

# Deploy to Railway
# Via web interface at railway.app
```

---

## 📦 GitHub Commands

```bash
# Initialize git repo
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial commit"

# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/game-keys-market.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main

# Update existing repo
git add .
git commit -m "Your message"
git push
```

---

## 🐛 Troubleshooting Commands

```bash
# Port 3000 in use (Windows)
netstat -ano | findstr :3000
taskkill /PID <number> /F

# Port 3000 in use (Mac/Linux)
lsof -i :3000
kill -9 <PID>

# Clear node modules
rm -rf backend/node_modules
npm install --prefix backend

# Reset database
rm database/gamekeys.db
npm start --prefix backend

# View server logs
npm start --prefix backend

# Stop server
Press Ctrl+C
```

---

## 📚 Documentation Commands

```bash
# View README
cat README.md

# View Quick Start
cat QUICKSTART.md

# View API Docs
cat API_DOCS.md

# View Deployment Guide
cat DEPLOY.md

# View GitHub Setup
cat GITHUB_SETUP.md
```

---

## 🔍 Code Navigation

```bash
# Frontend files
cd frontend
ls  # List files

# Backend files  
cd ../backend
ls  # List files

# Database files
cd ../database
ls  # List files
```

---

## 📊 File Size Info

```bash
# Windows - Check folder size
dir /s

# Mac/Linux - Check folder size
du -sh .

# Check npm package size
du -sh backend/node_modules
```

---

## 🌐 URL References

**Local Development:**
- Frontend: http://localhost:8000/ (or file://...)
- Backend: http://localhost:3000
- API Base: http://localhost:3000/api

**Deployed:**
- Will be different per hosting platform
- Check DEPLOY.md for specific URLs

---

## 🔐 Environment Variables

```bash
# View current environment
echo $NODE_ENV

# Set environment variable (Windows)
set NODE_ENV=production

# Set environment variable (Mac/Linux)
export NODE_ENV=production

# View .env file
cat backend/.env
```

---

## 🧪 Testing

```bash
# Test API endpoint
curl http://localhost:3000/api/games

# Test with data
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'
```

---

## 📝 Most Common Commands

| Task | Command |
|------|---------|
| **Install & Run** | `start.bat` or `./start.sh` |
| **Manual Start** | `cd backend && npm start` |
| **Install Deps** | `cd backend && npm install` |
| **Push to GitHub** | `git add . && git commit -m "msg" && git push` |
| **Stop Server** | `Ctrl+C` |
| **Fix Port Error** | `netstat -ano \| findstr :3000` then kill |
| **Check Node** | `node --version` |
| **View Files** | `ls` (Mac/Linux) or `dir` (Windows) |

---

## 🎓 Learning Resources

- **Node.js**: nodejs.org/docs
- **Express**: expressjs.com/guide/routing
- **SQLite**: sqlite.org/docs.html
- **JWT**: jwt.io
- **GitHub**: guides.github.com

---

**Tip:** Save this file and refer back when you forget a command! 📚