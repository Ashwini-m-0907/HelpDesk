# HelpDesk – Support Ticket Management System

A simple, professional full-stack helpdesk app built with React, Vite, Express, and JSON-file storage.

## Features
- Register and sign in with JWT authentication
- User dashboard with ticket statistics
- Create, view, and search support tickets
- Set priority (Low / Medium / High)
- Admin role can view all tickets and update status / assign tickets
- Responsive layout

## Requirements
- Node.js 18+
- npm

## Run the backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Backend runs at http://localhost:5000.

## Run the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## First admin account
Register normally, then promote your account manually for local development:
1. Stop the backend.
2. Open `backend/data/users.json`.
3. Find your user and change `"role": "user"` to `"role": "admin"`.
4. Restart the backend and sign in again.

## Notes
- Data is stored in JSON files under `backend/data/`; no database installation is needed.
- This is a learning/demo project. Before production use, add a real database, email verification, password reset, rate limiting, stronger audit logging, and deployment secrets management.
- Never commit your real `.env` file.
