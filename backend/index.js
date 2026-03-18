require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { pool, init } = require('./db');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'change-me';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'change-me-too';

async function query(sql, params) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

(async () => {
  try {
    await init();
  } catch (err) {
    console.error('Unable to initialize database:', err);
    process.exit(1);
  }
})();

function generateAccessToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '15m' });
}

async function storeRefreshToken(token, userId) {
  await query(
    'INSERT INTO refresh_tokens (token, userId, createdAt) VALUES (?, ?, ?)',
    [token, userId, Date.now()],
  );
}

async function removeRefreshToken(token) {
  await query('DELETE FROM refresh_tokens WHERE token = ?', [token]);
}

async function hasRefreshToken(token) {
  const rows = await query('SELECT token FROM refresh_tokens WHERE token = ?', [token]);
  return rows.length > 0;
}

function generateRefreshToken(user) {
  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_REFRESH_SECRET, { expiresIn: '30d' });
  storeRefreshToken(token, user.id).catch(() => undefined);
  return token;
}

function authMiddleware(requiredRoles = []) {
  return (req, res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });

    const token = header.substring(7);
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = payload;
      if (requiredRoles.length && !requiredRoles.includes(payload.role)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

// Async handler wrapper to catch unhandled promise rejections
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

app.get('/', (req, res) => {
  res.json({ message: 'PageTurn API is running' });
});

app.post('/auth/register', asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

  const existing = await query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (existing.length) return res.status(409).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 10);
  const user = {
    id: crypto.randomUUID().replace(/-/g, ''),
    email: email.toLowerCase(),
    name: name || '',
    passwordHash: hashed,
    role: 'reader',
    createdAt: Date.now(),
    profile: { theme: 'light', preferences: {} },
  };

  await query(
    'INSERT INTO users (id, email, name, passwordHash, role, createdAt, profile) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [user.id, user.email, user.name, user.passwordHash, user.role, user.createdAt, JSON.stringify(user.profile)],
  );

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  res.json({ accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}));

app.post('/auth/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

  const rows = await query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
  const user = rows[0];
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  res.json({ accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}));

app.post('/auth/refresh', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token' });

  if (!(await hasRefreshToken(refreshToken))) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }

  try {
    const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const rows = await query('SELECT * FROM users WHERE id = ?', [payload.userId]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'User not found' });

    const accessToken = generateAccessToken(user);
    res.json({ accessToken });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
}));

app.post('/auth/logout', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.sendStatus(204);

  await removeRefreshToken(refreshToken);
  res.sendStatus(204);
}));

app.get('/auth/me', authMiddleware(), asyncHandler(async (req, res) => {
  const rows = await query('SELECT id, email, name, role, profile FROM users WHERE id = ?', [req.user.userId]);
  const user = rows[0];
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  // Parse JSON profile safely
  let profile = {};
  if (typeof user.profile === 'string') {
    try {
      profile = JSON.parse(user.profile);
    } catch (e) {
      // ignore
    }
  } else if (user.profile) {
    profile = user.profile;
  }
  
  res.json({ user: { ...user, profile } });
}));

app.get('/books', asyncHandler(async (req, res) => {
  const books = await query('SELECT * FROM books ORDER BY createdAt DESC');
  const normalized = books.map((b) => ({
    ...b,
    tags: b.tags ? (typeof b.tags === 'string' ? JSON.parse(b.tags) : b.tags) : [],
  }));
  res.json({ books: normalized });
}));

app.get('/books/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const books = await query('SELECT * FROM books WHERE id = ?', [id]);
  const book = books[0];
  if (!book) return res.status(404).json({ error: 'Book not found' });
  
  const normalized = {
    ...book,
    tags: book.tags ? (typeof book.tags === 'string' ? JSON.parse(book.tags) : book.tags) : [],
  };
  res.json({ book: normalized });
}));

app.post('/books', authMiddleware(['author', 'admin']), asyncHandler(async (req, res) => {
  const { title, description, isPublished, tags, coverUrl } = req.body;

  const book = {
    id: crypto.randomUUID().replace(/-/g, ''),
    title: title || 'Untitled',
    description: description || '',
    authorId: req.user.userId,
    isPublished: Boolean(isPublished) ? 1 : 0,
    tags: Array.isArray(tags) ? tags : [],
    coverUrl: coverUrl || '',
    createdAt: Date.now(),
  };

  await query(
    'INSERT INTO books (id, title, description, authorId, isPublished, tags, coverUrl, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      book.id,
      book.title,
      book.description,
      book.authorId,
      book.isPublished,
      JSON.stringify(book.tags),
      book.coverUrl,
      book.createdAt,
    ],
  );

  res.status(201).json({ book });
}));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`PageTurn backend listening on http://localhost:${PORT}`);
});
