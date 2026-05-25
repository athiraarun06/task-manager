# TaskFlow Manager

A modern full-stack task management web application built with the MERN stack. Users can register, authenticate with JWT, and manage personal tasks with status, priority, search, filters, and sorting.

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React, Vite, Tailwind CSS, Axios, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcrypt |

## Features

- User registration and login with JWT (stored in `localStorage`)
- Protected routes and logout
- Full task CRUD (create, read, update, delete)
- Task status: Pending, In Progress, Completed
- Task priority: Low, Medium, High
- Per-user task isolation (users only see their own tasks)
- Search, filter by status/priority, sort by latest/oldest
- Responsive dashboard UI with stats, modals, loading/empty states
- Toast notifications and form validation
- Optional dark mode

## Project Structure

```
taskflow-manager/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   └── services/
    └── vite.config.js
```

## API Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (protected) |

### Tasks (all protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | List tasks (`search`, `status`, `priority`, `sort`) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

## Prerequisites

- Node.js 18+
- MongoDB (local install or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

## Local Setup

### 1. MongoDB

**Option A — Local MongoDB**

```bash
# macOS (Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Option B — MongoDB Atlas**

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user and allow your IP
3. Copy the connection string and use it as `MONGODB_URI`

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
npm run dev
```

Server runs at `http://localhost:5001` (macOS often uses port 5000 for AirPlay)

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Default VITE_API_URL=/api uses Vite proxy to localhost:5001
npm run dev
```

App runs at `http://localhost:5173`

## npm Scripts

### Backend

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run dev` | Start with file watch |
| `npm start` | Start production server |

### Frontend

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Environment Variables

### Backend (`.env`)

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=your_strong_secret_here
NODE_ENV=development
```

### Frontend (`.env`)

```env
VITE_API_URL=/api
```

For production, set `VITE_API_URL` to your deployed API URL (e.g. `https://your-api.onrender.com/api`).

## Deployment

Full step-by-step guide (Atlas, Render, Vercel, CORS, env vars, troubleshooting): **[DEPLOYMENT.md](./DEPLOYMENT.md)**

### Backend — Render

1. Push the repo to GitHub
2. On [render.com](https://render.com), create a **Web Service**
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables:
   - `MONGODB_URI` — Atlas connection string
   - `JWT_SECRET` — strong random secret
   - `NODE_ENV=production`
7. Deploy and note the URL (e.g. `https://taskflow-api.onrender.com`)

### Frontend — Vercel

1. Import the repo on [vercel.com](https://vercel.com)
2. Root directory: `frontend`
3. Framework preset: Vite
4. Build command: `npm run build`
5. Output directory: `dist`
6. Environment variable:
   - `VITE_API_URL=https://your-api.onrender.com/api`
7. Deploy

### CORS note

Production CORS is configured in `backend/config/cors.js`. Set `CLIENT_URL` on Render to your Vercel URL (comma-separated for multiple origins).

## Database Schemas

**User**

- `name` (String, required)
- `email` (String, required, unique)
- `password` (String, required, hashed)

**Task**

- `title` (String, required)
- `description` (String)
- `status` — Pending | In Progress | Completed
- `priority` — Low | Medium | High
- `user` (ObjectId ref User)
- `createdAt`, `updatedAt` (timestamps)

## Troubleshooting

### "Login request failed" or network errors

1. **Backend must be running** (separate terminal):
   ```bash
   cd backend && npm run dev
   ```
   You should see `Server running on http://localhost:5001`.

2. **Port 5000 on macOS** — Do not use port 5000; macOS Control Center (AirPlay) blocks it. This project uses **5001**.

3. **Restart the frontend** after changing `.env` or `vite.config.js`:
   ```bash
   cd frontend && npm run dev
   ```

4. **MongoDB must be running** — If the backend exits with `Database connection error`, either:
   - Install and start local MongoDB, or
   - Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free) and set `MONGODB_URI` in `backend/.env` to your Atlas connection string.

5. **Register before login** — Create an account on `/register` if you have not yet.

## License

MIT
