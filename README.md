# PageTurn (Book Reading Web App)

A cozy, bookstore-inspired reading app prototype with:
- Reader accounts (free/premium support planned)
- Author content submission flow (planned)
- Basic API and React frontend scaffold

## Quick start

### 1) Install dependencies

```bash
npm install
cd frontend && npm install
cd ../backend && npm install
```

### 2) Prepare the database

The backend uses **MySQL** for data storage. Make sure you have MySQL running locally (or update `.env` to point at a remote instance).

Create the database before starting the server:

```sql
CREATE DATABASE pageturn CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then update `backend/.env` with your MySQL connection settings.

### 3) Run locally

```bash
npm run dev
```

This starts:
- Frontend: http://localhost:5173 (Vite)
- Backend API: http://localhost:4000

### Notes

- The backend uses MySQL for persistence.
- Auth is JWT-based with refresh tokens stored in the database.
- The frontend stores tokens in localStorage and uses them for authenticated routes.
