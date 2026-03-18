const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pageturn',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function init() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(32) PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        name VARCHAR(255),
        passwordHash VARCHAR(255) NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'reader',
        createdAt BIGINT NOT NULL,
        profile JSON
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        token VARCHAR(512) PRIMARY KEY,
        userId VARCHAR(32) NOT NULL,
        createdAt BIGINT NOT NULL,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS books (
        id VARCHAR(32) PRIMARY KEY,
        title VARCHAR(512) NOT NULL,
        description TEXT,
        authorId VARCHAR(32) NULL,
        isPublished TINYINT(1) NOT NULL DEFAULT 0,
        tags JSON,
        coverUrl VARCHAR(1024),
        createdAt BIGINT NOT NULL,
        FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  } finally {
    conn.release();
  }
}

module.exports = { pool, init };
