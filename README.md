# HelpDesk — Support Ticket Management System

A full-stack support ticket management application built with React, Vite, Express, and JSON-file storage. It is designed as a learning and portfolio project and runs locally without a database installation.

## Features

### User
- Register and sign in with email/password authentication.
- Passwords are hashed with bcryptjs; sessions use signed JWTs.
- View a personal dashboard with ticket statistics.
- Switch between Support team and HR workspaces; tickets stay separate per workspace.
- Create tickets with title, category, priority, and description.
- Search and filter tickets by status.
- Open a ticket to review its description, requester, assignment, and timestamps.
- View account profile and sign out.

### Administrator
- View all users' tickets.
- Update ticket status and priority.
- Assign tickets to a team member.
- View ticket details and dashboard statistics.

### Engineering
- Responsive React UI for desktop and mobile.
- REST API with authentication and role-based authorization.
- Input validation, bounded JSON request size, basic authentication throttling, and common security response headers.
- JSON-file persistence; no database setup required.
- Health endpoint at `/api/health`.

## Requirements

- Node.js 18 or newer (Node.js 20 LTS or newer recommended).
- npm.

## 1. Configure and run the backend

Open PowerShell or a terminal in the project folder:

```powershell
cd backend
Copy-Item .env.example .env
```

Open `backend/.env` and replace `JWT_SECRET` with a random secret of at least 32 characters. Example generation in PowerShell:

```powershell
-join ((1..48 | ForEach-Object { '{0:x}' -f (Get-Random -Maximum 16) }))
```

Then install and start the backend:

```powershell
npm install
npm run dev
```

The API runs at `http://localhost:5000`.

Check the health endpoint in a browser: `http://localhost:5000/api/health`.

## 2. Run the frontend

Open a second terminal at the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

To build the frontend for production:

```powershell
npm run build
```

## 3. Create an administrator account

For safety, public registration always creates a normal user. To promote your own local account:

1. Register through the app.
2. In the `backend` folder run `npm run make-admin -- you@example.com`.
3. Sign out and sign in again.

## API overview

All routes are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health check |
| POST | `/auth/register` | Public | Register a user |
| POST | `/auth/login` | Public | Sign in |
| GET | `/auth/me` | Authenticated | Get current account |
| GET | `/tickets` | Authenticated | List visible tickets; optional `status`, `priority`, `search` filters |
| POST | `/tickets` | Authenticated | Create a ticket |
| GET | `/tickets/:id` | Owner or admin | Get ticket details |
| POST | `/tickets/:id/comments` | Owner or admin | Add a comment |
| PATCH | `/tickets/:id` | Admin | Update status, priority, or assignee |
| DELETE | `/tickets/:id` | Admin | Delete a ticket |

Authenticated requests use `Authorization: Bearer <token>`.
Ticket requests accept `X-Workspace-Id: support` or `X-Workspace-Id: hr`; the header defaults to `support`.

## Data storage

Application data is stored in:

- `backend/data/users.json`
- `backend/data/tickets.json`

Both files start empty. Back up these files before resetting or replacing project data. JSON-file storage is suitable for a local demo, not concurrent production workloads.
Tickets created before workspace support, or requests without a workspace header, belong to the Support team workspace.

## Tests

Run `npm test` from the project root.

## Project structure

```text
HelpDesk/
├── backend/
│   ├── data/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Navbar.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Troubleshooting

- **Backend says `JWT_SECRET` is missing/too short:** create `backend/.env` from `.env.example` and set a secret of 32+ characters.
- **Frontend cannot connect:** ensure the backend is running on port 5000. The backend allows the default Vite origins `http://localhost:5173` and `http://localhost:5174`; set `CLIENT_URL` to your frontend origin if using a different one.
- **Port already in use:** change `PORT` in `backend/.env` or stop the other process.
- **Admin controls are not visible:** promote the account in `users.json`, restart the backend, then sign out and sign in again.

## Security and production note

This is a portfolio/demo implementation, not production-ready software. Before real deployment, replace JSON storage with a transactional database, use a distributed rate limiter, add CSRF strategy if using cookies, password reset and email verification, audit logging, automated tests, secure deployment configuration, monitoring, and a formal backup/recovery process. Use HTTPS and never commit `.env` or real user data.
