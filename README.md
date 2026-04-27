# ⚡ TaskFlow — Real-Time Collaborative Task Management Platform

> **MERN Stack** | React · Node.js · Express · MongoDB · Socket.io · Redis · Docker · AWS

[![CI](https://github.com/your-username/taskflow/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/taskflow/actions)

---

## 📌 Project Highlights

| Feature | Implementation |
|---|---|
| **Real-Time Sync** | Socket.io WebSockets for live task/comment updates across all clients |
| **JWT Auth** | Access tokens (15m) + refresh tokens (7d, httpOnly cookie) with rotation |
| **RBAC** | Admin → Manager → Member role hierarchy enforced at middleware level |
| **Redis Caching** | 60%+ query load reduction via GET/SET with TTL and pattern invalidation |
| **Kanban Board** | @dnd-kit drag-and-drop with optimistic UI updates |
| **Stripe Payments** | Checkout sessions + customer portal + webhook lifecycle handling |
| **Docker** | Multi-stage builds for server (node:alpine) and client (nginx) |
| **CI/CD** | GitHub Actions: lint → test → Docker build (→ ECR push, stub) |

---

## 🗂 Project Structure

```
mern/
├── client/           # React + Vite frontend
│   ├── src/
│   │   ├── api/      # Axios + API modules
│   │   ├── components/
│   │   ├── hooks/    # useSocket
│   │   ├── pages/    # Landing, Auth, Dashboard, Kanban, Settings, Admin
│   │   └── store/    # Zustand (auth, workspace, task, notification)
│   ├── Dockerfile
│   └── nginx.conf
├── server/           # Node.js + Express backend
│   ├── src/
│   │   ├── config/   # db, redis, env
│   │   ├── controllers/
│   │   ├── middleware/  # auth, rbac, cache, rateLimiter
│   │   ├── models/   # User, Workspace, Project, Task, Comment, Notification, AuditLog
│   │   ├── routes/
│   │   ├── sockets/  # Socket.io event handlers
│   │   └── utils/
│   └── Dockerfile
├── docker-compose.yml
└── .github/workflows/ci.yml
```

---

## 🚀 Quick Start (Local Dev)

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- Redis (local or upstash.io)

### 1. Clone & setup environment
```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow

# Server env
cp server/.env.example server/.env
# Fill in MONGO_URI, REDIS_URL, JWT secrets, Stripe keys

# Client env
cp client/.env.example client/.env
```

### 2. Install dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Run in development
```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

App will be running at **http://localhost:5173**

---

## 🐳 Docker Compose (Production-like)

```bash
docker-compose up --build
```

Services:
- **MongoDB** on `27017`
- **Redis** on `6379`
- **Server** API on `5000`
- **Client** (nginx) on `80`

---

## 🧪 Running Tests

```bash
# Server unit + integration tests
cd server && npm test

# Client component tests
cd client && npm test
```

---

## 🔌 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| POST | `/api/auth/refresh` | Cookie | Rotate refresh token |
| GET | `/api/users/me` | JWT | Get current user profile |
| CRUD | `/api/workspaces` | JWT | Workspace management |
| CRUD | `/api/workspaces/:id/projects` | JWT | Project management |
| CRUD | `/api/projects/:id/tasks` | JWT | Task CRUD |
| PATCH | `/api/tasks/:id/move` | JWT | Kanban column move |
| GET | `/api/analytics` | Admin | Platform analytics |
| POST | `/api/stripe/checkout` | JWT | Upgrade to premium |
| POST | `/api/stripe/webhook` | Stripe | Subscription events |

---

## ⚡ Socket.io Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `join:workspace` | Client → Server | `workspaceId` |
| `task:created` | Server → Client | `Task` |
| `task:updated` | Server → Client | `Task` |
| `task:deleted` | Server → Client | `{ id }` |
| `task:moved` | Server → Client | `{ taskId, status, position }` |
| `comment:new` | Server → Client | `Comment` |
| `user:online` | Server → Client | `{ user, workspaceId }` |
| `user:typing` | Server → Client | `{ user, taskId }` |

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Framer Motion, @dnd-kit, Recharts, Zustand |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose) + compound indexes + full-text search |
| **Cache** | Redis (ioredis) with TTL caching |
| **Real-Time** | Socket.io (WebSockets + polling fallback) |
| **Auth** | JWT (access + refresh), bcrypt |
| **Payments** | Stripe (Subscriptions, webhooks, customer portal) |
| **DevOps** | Docker, Docker Compose, GitHub Actions CI/CD |
| **Deployment** | AWS ECS (stubbed in CI) |

---

## 📄 License

MIT © 2026 TaskFlow
