require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'change-me';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'change-me-too';

function generateAccessToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '15m' });
}

async function storeRefreshToken(token, userId) {
  await prisma.refresh_tokens.create({
    data: {
      token,
      userId,
      createdAt: Date.now(),
    },
  });
}

async function removeRefreshToken(token) {
  try {
    await prisma.refresh_tokens.delete({ where: { token } });
  } catch (err) {
    // Ignore if it doesn't exist
  }
}

async function hasRefreshToken(token) {
  const record = await prisma.refresh_tokens.findUnique({ where: { token } });
  return !!record;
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
  res.json({ message: 'PageTurn API is running with Prisma' });
});

app.post('/auth/register', asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

  const existing = await prisma.users.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 10);
  
  const user = await prisma.users.create({
    data: {
      id: crypto.randomUUID().replace(/-/g, ''),
      email: email.toLowerCase(),
      name: name || '',
      passwordHash: hashed,
      role: 'reader',
      createdAt: Date.now(),
      profile: { theme: 'light', preferences: {} },
    }
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  res.json({ accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}));

app.post('/auth/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

  const user = await prisma.users.findUnique({ where: { email: email.toLowerCase() } });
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
    const user = await prisma.users.findUnique({ where: { id: payload.userId } });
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
  const user = await prisma.users.findUnique({
    where: { id: req.user.userId },
    select: { id: true, email: true, name: true, role: true, profile: true }
  });
  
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
  const books = await prisma.books.findMany({
    orderBy: { createdAt: 'desc' }
  });
  
  // Since Prisma 7 with SQLite/MySQL often returns JSON as parsed object, handle gracefully
  const normalized = books.map((b) => ({
    ...b,
    // Convert BigInt to Number for JSON serialization if needed
    createdAt: Number(b.createdAt), 
    tags: b.tags ? (typeof b.tags === 'string' ? JSON.parse(b.tags) : b.tags) : [],
  }));
  res.json({ books: normalized });
}));

app.get('/books/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const book = await prisma.books.findUnique({ where: { id } });
  if (!book) return res.status(404).json({ error: 'Book not found' });
  
  const normalized = {
    ...book,
    createdAt: Number(book.createdAt),
    tags: book.tags ? (typeof book.tags === 'string' ? JSON.parse(book.tags) : book.tags) : [],
  };
  res.json({ book: normalized });
}));

app.post('/books', authMiddleware(['author', 'admin']), asyncHandler(async (req, res) => {
  const { title, description, isPublished, tags, coverUrl } = req.body;

  const book = await prisma.books.create({
    data: {
      id: crypto.randomUUID().replace(/-/g, ''),
      title: title || 'Untitled',
      description: description || '',
      authorId: req.user.userId,
      isPublished: Boolean(isPublished),
      tags: Array.isArray(tags) ? tags : [],
      coverUrl: coverUrl || '',
      createdAt: Date.now(),
    }
  });

  res.status(201).json({ 
    book: {
      ...book,
      createdAt: Number(book.createdAt)
    } 
  });
}));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

// Graceful shutdown for Prisma
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`PageTurn backend listening on http://localhost:${PORT}`);
});
