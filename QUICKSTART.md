# Install Dependencies and Start Server - Quick Guide

## Quick Start (30 seconds)

### Step 1: Open Terminal in Backend Folder
```bash
cd c:\Users\MASHIRO\Documents\Project\backend
```

### Step 2: Install Dependencies
```bash
npm install
```

This installs all required packages (takes ~2-3 minutes for first time)

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
Connected to SQLite database
Sample games inserted
Server running on http://localhost:3000
```

### Step 4: Open Frontend
In a new browser window, open any of these:
- `file:///c:/Users/MASHIRO/Documents/Project/frontend/index.html` 
- Or use Python server: `python -m http.server 8000` (in frontend folder)

## What Just Happened?

✅ Node.js server started on port 3000
✅ SQLite database created
✅ Sample games loaded
✅ Ready for API calls

## Test the Setup

1. Click "สมัครสมาชิก" (Register)
2. Create a test account
3. Log in with your account
4. Browse the shop
5. Try to buy a game

## Stop the Server

Press `Ctrl + C` in the terminal

## If You Get Errors

### "Port 3000 already in use"
```bash
# List processes using port 3000
netstat -ano | findstr :3000
# Kill the process
taskkill /PID <number> /F
```

### "npm: command not found"
Install Node.js from https://nodejs.org/

### Database error
Delete `database/gamekeys.db` and restart the server

## All Commands

```bash
# Install dependencies (first time only)
npm install

# Start server (normal mode)
npm start

# Start server (auto-reload on file changes - need nodemon)
npm run dev

# Check if Node.js installed
node --version

# Check if npm installed
npm --version
```

Enjoy! 🎮🌸