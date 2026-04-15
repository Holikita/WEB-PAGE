# Game Keys Market - Environment Configuration

## Development Environment

### Frontend Setup
- Location: `c:\Users\MASHIRO\Documents\Project\frontend`
- Open `index.html` directly in browser or use a local server
- Uses vanilla HTML/CSS/JavaScript (no build tools needed)

### Backend Setup
- Location: `c:\Users\MASHIRO\Documents\Project\backend`
- Technology: Node.js + Express.js
- Database: SQLite (file-based)

### Database Setup
- Location: `c:\Users\MASHIRO\Documents\Project\database`
- Type: SQLite
- File: `gamekeys.db` (created automatically)

## Installation Steps

### 1. Install Backend Dependencies
```bash
cd c:\Users\MASHIRO\Documents\Project\backend
npm install
```

This will install:
- express - Web framework
- sqlite3 - Database driver
- bcryptjs - Password hashing
- jsonwebtoken - JWT authentication
- cors - Cross-Origin Resource Sharing
- dotenv - Environment variables

### 2. Start the Backend Server
```bash
npm start
```

The server will:
- Create SQLite database at `../database/gamekeys.db`
- Initialize tables automatically
- Load sample games
- Run on `http://localhost:3000`

### 3. Open the Frontend
Option A: Direct Browser
- Open `c:\Users\MASHIRO\Documents\Project\frontend\index.html` in your browser

Option B: Using Python Server
```bash
cd c:\Users\MASHIRO\Documents\Project\frontend
python -m http.server 8000
```
Then visit `http://localhost:8000`

## Project Features

✅ Beautiful Salmon Pink UI
✅ User Registration & Login
✅ Game Marketplace
✅ Shopping System
✅ User Profiles
✅ Purchase History
✅ Admin Panel
✅ Game Management
✅ Order Management
✅ User Management
✅ Statistics Dashboard

## API Server

The backend server provides REST API endpoints:
- Authentication (Login/Register)
- Games CRUD
- Orders Management
- User Profiles
- Admin Dashboard

Base URL: `http://localhost:3000/api`

## Testing

### Test User Account
Create a new account in the registration page.

### Test Admin Account
Create an account and manually set `isAdmin = 1` in the users table in the database.

## Color Scheme

All pages use a beautiful Salmon Pink color scheme:
- Primary Pink: #FF9999
- Light Pink: #FFB3B3
- Lighter Pink: #FFCCCC
- Dark Pink: #FF6B6B
- Text Dark: #333333
- Text Light: #666666

## File Structure

```
c:\Users\MASHIRO\Documents\Project\
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── shop.html
│   ├── profile.html
│   ├── admin.html
│   ├── styles.css
│   ├── script.js
│   ├── auth.js
│   ├── shop.js
│   ├── profile.js
│   └── admin.js
├── backend/
│   ├── package.json
│   ├── server.js
│   └── node_modules/ (created after npm install)
├── database/
│   ├── schema.sql
│   └── gamekeys.db (created automatically)
└── README.md

## Commands Summary

```bash
# Install dependencies
cd backend && npm install

# Start server
npm start

# Development mode with auto-reload
npm run dev

# Open frontend
cd frontend
python -m http.server 8000
```

## URL Links

- Frontend Home: `http://localhost:8000/` or open `index.html` directly
- Backend API: `http://localhost:3000/api`
- Admin Panel: `http://localhost:8000/admin.html` (requires login)

## Security Notes

- ⚠️ Change JWT_SECRET in server.js for production
- ⚠️ Use HTTPS in production
- ⚠️ Implement proper payment gateway
- ⚠️ Add email verification
- ⚠️ Implement rate limiting
- ⚠️ Add input sanitization

## Troubleshooting

### Port 3000 Already in Use
```bash
# Find and kill the process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### SQLite Database Issues
- Delete `database/gamekeys.db` and restart server to reset
- Check file permissions on database directory

### CORS Errors
- Make sure backend is running on `http://localhost:3000`
- Check CORS is enabled in server.js

---

Happy coding! 🎮🌸