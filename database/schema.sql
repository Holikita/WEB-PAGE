-- Game Keys Market Database Schema
-- SQLite Database

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    isAdmin INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Games Table
CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    stock INTEGER NOT NULL,
    emoji TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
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
);

-- Sample Games Data
INSERT INTO games (title, description, price, stock, emoji) VALUES
    ('The Witcher 3', 'Adventure RPG', 299, 10, '🧙'),
    ('Cyberpunk 2077', 'Sci-Fi Action', 399, 5, '🤖'),
    ('Elden Ring', 'Dark Fantasy', 349, 8, '⚔️'),
    ('Starfield', 'Space Adventure', 449, 12, '🚀'),
    ('Baldurs Gate 3', 'Fantasy RPG', 399, 6, '🐉'),
    ('Palworld', 'Survival Game', 179, 20, '🎮');

-- Sample Admin User (password: admin123)
-- INSERT INTO users (username, email, password, isAdmin) VALUES
--     ('admin', 'admin@gamekeys.com', 'hashed_password_here', 1);