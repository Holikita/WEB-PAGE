require('dotenv').config();
const express = require('express');
const sqlite = require('sqlite3');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const examples = require('../frontend/catalog.json');

const root = path.resolve(__dirname, '..');
const dbPath = process.env.DATABASE_PATH || path.join(root, 'database', 'gamekeys.db');
const port = Number(process.env.PORT || 3000);
const production = process.env.NODE_ENV === 'production';
const secret = process.env.JWT_SECRET || (production ? '' : randomBytes(32).toString('hex'));
if (Buffer.byteLength(secret) < 32) throw new Error('Set JWT_SECRET to at least 32 bytes');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new sqlite.Database(dbPath);
db.configure('busyTimeout', 5000);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use('/api', (_, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const run = (sql, values = []) => new Promise((resolve, reject) => {
  db.run(sql, values, function (error) {
    if (error) reject(error);
    else resolve(this);
  });
});
const get = (sql, values = []) => new Promise((resolve, reject) => {
  db.get(sql, values, (error, row) => error ? reject(error) : resolve(row));
});
const all = (sql, values = []) => new Promise((resolve, reject) => {
  db.all(sql, values, (error, rows) => error ? reject(error) : resolve(rows));
});
const exec = (sql) => new Promise((resolve, reject) => {
  db.exec(sql, (error) => error ? reject(error) : resolve());
});
const fail = (res, status, code) => res.status(status).json({ code });
const route = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const isConstraint = (error) => error.code === 'SQLITE_CONSTRAINT';

const accountFields = 'id, username, email, createdAt, isAdmin';
const gameFields = 'id, title, description, price, stock, emoji, createdAt';
const orderFields = 'o.id, o.userId, o.gameId, o.gameKey, o.totalPrice, o.status, o.createdAt, g.title';
const gameExists = (id) => get('SELECT id, stock, price FROM games WHERE id = ?', [id]);

const authenticate = route(async (req, res, next) => {
  const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return fail(res, 401, 'unauthorized');
  let claims;
  try {
    claims = jwt.verify(token, secret, { algorithms: ['HS256'] });
  } catch {
    return fail(res, 401, 'unauthorized');
  }
  const user = await get('SELECT ' + accountFields + ' FROM users WHERE id = ?', [claims.id]);
  if (!user) return fail(res, 401, 'unauthorized');
  req.user = user;
  next();
});

function adminOnly(req, res, next) {
  if (!req.user.isAdmin) return fail(res, 403, 'forbidden');
  next();
}

const trim = (value) => typeof value === 'string' ? value.trim() : '';
const validPassword = (value) => typeof value === 'string' && value.length > 0 && Buffer.byteLength(value) <= 72;

app.post('/api/auth/register', route(async (req, res) => {
  const username = trim(req.body?.username);
  const email = trim(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (username.length < 2 || username.length > 40 || email.length > 254
      || !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) || !validPassword(password) || password.length < 8) {
    return fail(res, 400, 'invalid_registration');
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const result = await run(
      `INSERT INTO users (username, email, password)
        SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = ? COLLATE NOCASE)`,
      [username, email, hash, email],
    );
    if (!result.changes) return fail(res, 409, 'duplicate_account');
  } catch (error) {
    if (isConstraint(error)) return fail(res, 409, 'duplicate_account');
    throw error;
  }
  res.status(201).json({ message: 'User registered successfully' });
}));

app.post('/api/auth/login', route(async (req, res) => {
  const email = trim(req.body?.email);
  const username = trim(req.body?.username);
  const password = req.body?.password;
  if ((!email && !username) || typeof password !== 'string' || !password.length) {
    return fail(res, 401, 'invalid_credentials');
  }
  const user = email
    ? await get('SELECT * FROM users WHERE email = ? COLLATE NOCASE ORDER BY (email = ?) DESC, id LIMIT 1', [email, email])
    : await get('SELECT * FROM users WHERE username = ?', [username]);
  if (!user || !await bcrypt.compare(password, user.password)) return fail(res, 401, 'invalid_credentials');
  const token = jwt.sign({ id: user.id }, secret, { algorithm: 'HS256', expiresIn: '24h' });
  res.json({ token, username: user.username, isAdmin: Boolean(user.isAdmin) });
}));

app.get('/api/user/profile', authenticate, (req, res) => {
  res.json({ ...req.user, isAdmin: Boolean(req.user.isAdmin) });
});

app.get('/api/games', route(async (_, res) => {
  res.json(await all('SELECT ' + gameFields + ' FROM games ORDER BY id'));
}));

app.get('/api/games/:id', route(async (req, res) => {
  const game = await get('SELECT ' + gameFields + ' FROM games WHERE id = ?', [req.params.id]);
  if (!game) return fail(res, 404, 'not_found');
  res.json(game);
}));

function readGame(body) {
  const title = trim(body?.title);
  const description = trim(body?.description);
  const emoji = trim(body?.emoji);
  const price = body?.price;
  const stock = body?.stock;
  if (!title || title.length > 120 || description.length > 500 || emoji.length > 20
      || !Number.isFinite(price) || price < 0 || price > 1000000
      || !Number.isSafeInteger(stock) || stock < 0 || stock > 1000000) return null;
  return { title, description, emoji, price: Math.round(price * 100) / 100, stock };
}

app.post('/api/games', authenticate, adminOnly, route(async (req, res) => {
  const game = readGame(req.body);
  if (!game) return fail(res, 400, 'invalid_game');
  const result = await run(
    'INSERT INTO games (title, description, price, stock, emoji) VALUES (?, ?, ?, ?, ?)',
    [game.title, game.description, game.price, game.stock, game.emoji],
  );
  res.status(201).json({ id: result.lastID, message: 'Game added' });
}));

app.put('/api/games/:id', authenticate, adminOnly, route(async (req, res) => {
  const game = readGame(req.body);
  if (!game) return fail(res, 400, 'invalid_game');
  const result = await run(
    'UPDATE games SET title = ?, description = ?, price = ?, stock = ?, emoji = COALESCE(?, emoji) WHERE id = ?',
    [game.title, game.description, game.price, game.stock, req.body.emoji === undefined ? null : game.emoji, req.params.id],
  );
  if (!result.changes) return fail(res, 404, 'not_found');
  res.json({ message: 'Game updated' });
}));

app.delete('/api/games/:id', authenticate, adminOnly, route(async (req, res) => {
  try {
    const result = await run('DELETE FROM games WHERE id = ?', [req.params.id]);
    if (!result.changes) return fail(res, 404, 'not_found');
  } catch (error) {
    if (isConstraint(error)) return fail(res, 409, 'game_has_orders');
    throw error;
  }
  res.json({ message: 'Game deleted' });
}));

app.post('/api/orders', authenticate, route(async (req, res) => {
  const { gameId: rawGameId, expectedPrice, requestId } = req.body || {};
  const gameId = typeof rawGameId === 'string' && /^\d+$/.test(rawGameId) ? Number(rawGameId) : rawGameId;
  if (!Number.isSafeInteger(gameId) || gameId <= 0) return fail(res, 400, 'not_found');
  if ((expectedPrice !== undefined && !Number.isFinite(expectedPrice))
      || (requestId !== undefined && (typeof requestId !== 'string' || !/^[\w-]{8,64}$/.test(requestId)))) {
    return fail(res, 400, 'invalid_order');
  }

  const reply = (status, id, state = 'pending') => res.status(status).json({ id, status: state, message: 'Order created' });
  const existingOrder = () => get('SELECT id, status FROM orders WHERE userId = ? AND requestId = ?', [req.user.id, requestId]);
  if (requestId) {
    const existing = await existingOrder();
    if (existing) return reply(200, existing.id, existing.status);
  }
  try {
    const result = await run(
      `INSERT INTO orders (userId, gameId, totalPrice, status, requestId)
       SELECT ?, id, price, 'pending', ? FROM games
       WHERE id = ? AND stock > 0 AND (? IS NULL OR price = ?)`,
      [req.user.id, requestId ?? null, gameId, expectedPrice ?? null, expectedPrice ?? null],
    );
    if (result.changes) return reply(201, result.lastID);
  } catch (error) {
    if (!requestId || !isConstraint(error)) throw error;
    const existing = await existingOrder();
    if (existing) return reply(200, existing.id, existing.status);
    throw error;
  }
  if (requestId) {
    const existing = await existingOrder();
    if (existing) return reply(200, existing.id, existing.status);
  }
  const game = await gameExists(gameId);
  if (!game) return fail(res, 404, 'not_found');
  if (game.stock <= 0) return fail(res, 409, 'out_of_stock');
  return fail(res, 409, 'price_changed');
}));

app.get('/api/orders', authenticate, route(async (req, res) => {
  res.json(await all(`SELECT ${orderFields} FROM orders o LEFT JOIN games g ON o.gameId = g.id
    WHERE o.userId = ? ORDER BY o.id DESC`, [req.user.id]));
}));

app.get('/api/admin/orders', authenticate, adminOnly, route(async (_, res) => {
  res.json(await all(`SELECT ${orderFields}, u.username FROM orders o
    LEFT JOIN users u ON o.userId = u.id LEFT JOIN games g ON o.gameId = g.id
    ORDER BY o.id DESC`));
}));

app.patch('/api/admin/orders/:id', authenticate, adminOnly, route(async (req, res) => {
  const status = req.body?.status;
  const key = trim(req.body?.gameKey);
  if (status !== 'cancelled' && (status !== 'completed' || !key || key.length > 256)) {
    return fail(res, 400, 'invalid_order_status');
  }
  const result = await run(
    'UPDATE orders SET status = ?, gameKey = ? WHERE id = ? AND status = ?',
    [status, status === 'completed' ? key : null, req.params.id, 'pending'],
  );
  if (!result.changes) return fail(res, 409, 'order_closed');
  res.json({ id: Number(req.params.id), status });
}));

app.get('/api/admin/users', authenticate, adminOnly, route(async (_, res) => {
  res.json(await all('SELECT ' + accountFields + ' FROM users ORDER BY id'));
}));

app.get('/api/admin/stats', authenticate, adminOnly, route(async (_, res) => {
  res.json(await get(`SELECT
    (SELECT COALESCE(SUM(totalPrice), 0) FROM orders WHERE status='completed') AS totalSales,
    (SELECT COUNT(*) FROM users) AS totalUsers,
    (SELECT COUNT(*) FROM games) AS totalGames,
    (SELECT COUNT(*) FROM orders) AS totalOrders`));
}));

app.use('/api', (_, res) => fail(res, 404, 'not_found'));
app.use(express.static(path.join(root, 'frontend')));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 400 || error.status === 413) return fail(res, error.status, 'invalid_request');
  console.error(error);
  return fail(res, 500, 'request_failed');
});

async function start() {
  await exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  await exec(fs.readFileSync(path.join(root, 'database', 'schema.sql'), 'utf8'));
  await exec('BEGIN IMMEDIATE');
  try {
    const columns = await all('PRAGMA table_info(orders)');
    if (!columns.some((column) => column.name === 'requestId')) {
      await exec('ALTER TABLE orders ADD COLUMN requestId TEXT');
    }
    await exec(`
      CREATE UNIQUE INDEX IF NOT EXISTS orders_by_request ON orders (userId, requestId);
      CREATE INDEX IF NOT EXISTS orders_by_game ON orders (gameId);
      CREATE TRIGGER IF NOT EXISTS reserve_stock_for_pending_order
      AFTER INSERT ON orders WHEN NEW.status = 'pending'
      BEGIN
        UPDATE games SET stock = stock - 1 WHERE id = NEW.gameId;
      END;
      CREATE TRIGGER IF NOT EXISTS release_stock_for_cancelled_order
      AFTER UPDATE OF status ON orders WHEN OLD.status = 'pending' AND NEW.status = 'cancelled'
      BEGIN
        UPDATE games SET stock = stock + 1 WHERE id = NEW.gameId;
      END;
    `);
    const previousGames = await get("SELECT seq FROM sqlite_sequence WHERE name = 'games'");
    if (process.env.SEED_DEMO === 'true' && !previousGames) {
      for (const game of examples) {
        await run(`INSERT OR IGNORE INTO games (id, title, description, price, stock, emoji)
          VALUES (?, ?, ?, ?, ?, ?)`, [game.id, game.title, game.description, game.price, game.stock, game.emoji]);
      }
    }
    await exec('COMMIT');
  } catch (error) {
    await exec('ROLLBACK');
    throw error;
  }
  app.listen(port, () => console.log('MASHIRO MARKET listening on port ' + port));
}

start().catch((error) => {
  console.error(error);
  process.exitCode = 1;
  db.close();
});
