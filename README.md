# Dayflow

Dayflow is a Human Resource Management System being developed for the Odoo x NMIT hackathon.

This repository currently contains the initial project and database foundation:

- `frontend/` — React application powered by Vite
- `backend/` — Node.js and Express API foundation
- `database/schema.sql` — MySQL database schema

## Requirements

- Node.js 18 or newer
- npm
- MySQL 8 or newer

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will print its local URL in the terminal.

## Run the backend

First, create the database and tables using `database/schema.sql`, then copy the environment example:

```bash
mysql -u your_mysql_username -p < database/schema.sql
cp backend/.env.example backend/.env
```

Update `backend/.env` with your local MySQL username and password. Do not commit `backend/.env`.

Then start the backend:

```bash
cd backend
npm install
npm run dev
```

The backend listens on port `5000` by default. Set `PORT` in `backend/.env` to use another port.

The server health endpoint is available at `http://localhost:5000/api/health`.
The database health endpoint is available at `http://localhost:5000/api/health/db`.

Database credentials must be configured in `backend/.env`. Authentication and HRMS features will be added later.
