// Game Keys Market - Server Setup

const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, '..', 'database', 'gamekeys.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Database connection error:', err);
    else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    db.serialize(() => {
        // Users table
        db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                isAdmin INTEGER DEFAULT 0,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Games table
        db.run(`
            CREATE TABLE IF NOT EXISTS games (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                price REAL NOT NULL,
                stock INTEGER NOT NULL,
                emoji TEXT,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Orders table
        db.run(`
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId INTEGER NOT NULL,
                gameId INTEGER NOT NULL,
                gameKey TEXT,
                totalPrice REAL NOT NULL,
                status TEXT DEFAULT 'pending',
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (userId) REFERENCES users(id),
                FOREIGN KEY (gameId) REFERENCES games(id)
            )
        `);

        // Insert sample games if they don't exist
        db.all("SELECT COUNT(*) as count FROM games", (err, rows) => {
            if (rows[0].count === 0) {
                const games = [
                    { title: 'The Witcher 3', description: 'Adventure RPG', price: 299, stock: 10, emoji: '🧙' },
                    { title: 'Cyberpunk 2077', description: 'Sci-Fi Action', price: 399, stock: 5, emoji: '🤖' },
                    { title: 'Elden Ring', description: 'Dark Fantasy', price: 349, stock: 8, emoji: '⚔️' },
                    { title: 'Starfield', description: 'Space Adventure', price: 449, stock: 12, emoji: '🚀' },
                    { title: 'Baldurs Gate 3', description: 'Fantasy RPG', price: 399, stock: 6, emoji: '🐉' },
                    { title: 'Palworld', description: 'Survival Game', price: 179, stock: 20, emoji: '🎮' },
                ];

                games.forEach(game => {
                    db.run(
                        'INSERT INTO games (title, description, price, stock, emoji) VALUES (?, ?, ?, ?, ?)',
                        [game.title, game.description, game.price, game.stock, game.emoji]
                    );
                });
                console.log('Sample games inserted');
            }
        });
    });
}

// Middleware: Verify JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Access token required' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user;
        next();
    });
}

// Routes

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword],
            function(err) {
                if (err) {
                    return res.status(400).json({ message: 'Username or email already exists' });
                }
                res.status(201).json({ message: 'User registered successfully' });
            }
        );
    } catch (error) {
        res.status(500).json({ message: 'Registration failed' });
    }
});

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password required' });
    }

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err || !user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, isAdmin: user.isAdmin },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            username: user.username,
            isAdmin: !!user.isAdmin
        });
    });
});

// Games Routes
app.get('/api/games', (req, res) => {
    db.all('SELECT * FROM games', (err, rows) => {
        if (err) return res.status(500).json({ message: 'Error fetching games' });
        res.json(rows);
    });
});

app.get('/api/games/:id', (req, res) => {
    db.get('SELECT * FROM games WHERE id = ?', [req.params.id], (err, row) => {
        if (err || !row) return res.status(404).json({ message: 'Game not found' });
        res.json(row);
    });
});

// Admin: Add Game
app.post('/api/games', authenticateToken, (req, res) => {
    const { title, description, price, stock, emoji } = req.body;

    db.run('SELECT isAdmin FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user || !user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        db.run(
            'INSERT INTO games (title, description, price, stock, emoji) VALUES (?, ?, ?, ?, ?)',
            [title, description, price, stock, emoji],
            function(err) {
                if (err) return res.status(500).json({ message: 'Error adding game' });
                res.status(201).json({ id: this.lastID, message: 'Game added' });
            }
        );
    });
});

// Admin: Update Game
app.put('/api/games/:id', authenticateToken, (req, res) => {
    const { title, description, price, stock } = req.body;

    db.run('SELECT isAdmin FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user || !user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        db.run(
            'UPDATE games SET title = ?, description = ?, price = ?, stock = ? WHERE id = ?',
            [title, description, price, stock, req.params.id],
            (err) => {
                if (err) return res.status(500).json({ message: 'Error updating game' });
                res.json({ message: 'Game updated' });
            }
        );
    });
});

// Admin: Delete Game
app.delete('/api/games/:id', authenticateToken, (req, res) => {
    db.run('SELECT isAdmin FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user || !user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        db.run('DELETE FROM games WHERE id = ?', [req.params.id], (err) => {
            if (err) return res.status(500).json({ message: 'Error deleting game' });
            res.json({ message: 'Game deleted' });
        });
    });
});

// Orders Routes
app.post('/api/orders', authenticateToken, (req, res) => {
    const { gameId } = req.body;

    db.get('SELECT * FROM games WHERE id = ?', [gameId], (err, game) => {
        if (err || !game) return res.status(404).json({ message: 'Game not found' });

        if (game.stock <= 0) {
            return res.status(400).json({ message: 'Out of stock' });
        }

        db.run(
            'INSERT INTO orders (userId, gameId, totalPrice, status) VALUES (?, ?, ?, ?)',
            [req.user.id, gameId, game.price, 'completed'],
            function(err) {
                if (err) return res.status(500).json({ message: 'Error creating order' });

                db.run('UPDATE games SET stock = stock - 1 WHERE id = ?', [gameId]);

                res.status(201).json({
                    id: this.lastID,
                    message: 'Order created',
                    gameKey: 'XXXX-XXXX-XXXX-XXXX'
                });
            }
        );
    });
});

app.get('/api/orders', authenticateToken, (req, res) => {
    db.all(
        'SELECT o.*, g.title FROM orders o JOIN games g ON o.gameId = g.id WHERE o.userId = ?',
        [req.user.id],
        (err, rows) => {
            if (err) return res.status(500).json({ message: 'Error fetching orders' });
            res.json(rows);
        }
    );
});

// Admin: Get all orders
app.get('/api/admin/orders', authenticateToken, (req, res) => {
    db.run('SELECT isAdmin FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user || !user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        db.all(
            'SELECT o.*, u.username, g.title FROM orders o JOIN users u ON o.userId = u.id JOIN games g ON o.gameId = g.id',
            (err, rows) => {
                if (err) return res.status(500).json({ message: 'Error fetching orders' });
                res.json(rows);
            }
        );
    });
});

// User Routes
app.get('/api/user/profile', authenticateToken, (req, res) => {
    db.get(
        'SELECT id, username, email, createdAt FROM users WHERE id = ?',
        [req.user.id],
        (err, user) => {
            if (err || !user) return res.status(404).json({ message: 'User not found' });
            res.json(user);
        }
    );
});

// Admin: Get all users
app.get('/api/admin/users', authenticateToken, (req, res) => {
    db.run('SELECT isAdmin FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user || !user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        db.all('SELECT id, username, email, createdAt FROM users', (err, rows) => {
            if (err) return res.status(500).json({ message: 'Error fetching users' });
            res.json(rows);
        });
    });
});

// Admin: Get stats
app.get('/api/admin/stats', authenticateToken, (req, res) => {
    db.run('SELECT isAdmin FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user || !user.isAdmin) {
            return res.status(403).json({ message: 'Admin access required' });
        }

        db.all(
            `SELECT 
                (SELECT SUM(totalPrice) FROM orders) as totalSales,
                (SELECT COUNT(*) FROM users) as totalUsers,
                (SELECT COUNT(*) FROM games) as totalGames,
                (SELECT COUNT(*) FROM orders) as totalOrders`,
            (err, stats) => {
                if (err) return res.status(500).json({ message: 'Error fetching stats' });
                res.json(stats[0]);
            }
        );
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Frontend: Open c:\\Users\\MASHIRO\\Documents\\Project\\frontend\\index.html`);
    console.log(`API Documentation available at http://localhost:${PORT}/api`);
});