# Dayflow

Dayflow is a Human Resource Management System being developed for the Odoo x NMIT hackathon.

This repository currently contains the initial project foundation:

- `frontend/` — React application powered by Vite
- `backend/` — Node.js and Express API foundation
- `database/schema.sql` — placeholder for the database schema

## Requirements

- Node.js 18 or newer
- npm

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will print its local URL in the terminal.

## Run the backend

```bash
cd backend
npm install
npm run dev
```

The backend listens on port `5000` by default. Set `PORT` in `backend/.env` to use another port.

The current health endpoint is available at `http://localhost:5000/api/health`.

No manual configuration is required for the initial setup. Database, JWT, bcrypt, and HRMS features will be added later.
