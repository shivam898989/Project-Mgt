# 📊 ProjectFlow — Full Stack Project Management System

A production-ready project management system built with **React.js**, **Node.js**, **Express**, **PostgreSQL**, and **Docker**. Features include JWT-based authentication, role-based access control, Kanban boards, task management, and a premium dark-themed UI.

---

## 🚀 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | Single Page Application |
| Styling | Vanilla CSS | Glassmorphism dark theme |
| Backend | Node.js + Express | RESTful API Server |
| Database | PostgreSQL 16 | Relational data storage |
| ORM | Sequelize | Models, migrations, queries |
| Auth | JWT (Access + Refresh) | Secure authentication |
| Security | bcrypt, helmet, cors, rate-limit | Hardened backend |
| Container | Docker + Docker Compose | Full-stack deployment |

---

## ✨ Features

- **🔐 JWT Authentication** — Secure login/register with access + refresh tokens
- **👥 Role-Based Access Control** — Admin, Manager, and Member roles with granular permissions
- **📋 Kanban Board** — Drag-and-drop task management across status columns
- **📊 Dashboard** — Real-time stats, activity feed, and personal task list
- **🏗️ Project Management** — Create, edit, and manage projects with team members
- **✅ Task Tracking** — Full CRUD with priorities, due dates, assignments, and comments
- **💬 Comments** — Discussion threads on every task
- **📝 Activity Log** — Track all user actions across projects
- **🐳 Docker** — One-command deployment with Docker Compose
- **🎨 Premium UI** — Dark glassmorphism theme with micro-animations

---

## 📁 Project Structure

```
Project-Mgt/
├── docker-compose.yml          # Orchestrates all services
├── .gitignore
├── README.md
├── server/                     # Express API
│   ├── Dockerfile
│   ├── package.json
│   ├── .env
│   └── src/
│       ├── index.js            # Entry point
│       ├── app.js              # Express setup + middleware
│       ├── config/             # Database & env config
│       ├── models/             # Sequelize models (7 tables)
│       ├── controllers/        # Business logic
│       ├── routes/             # API route definitions
│       ├── middleware/         # Auth, RBAC, validation, errors
│       ├── validators/         # Input validation rules
│       ├── seeders/            # Demo data seeder
│       └── utils/              # JWT, logger, custom errors
├── client/                     # React SPA
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx             # Router setup
│       ├── index.css           # Complete design system
│       ├── api/                # Axios instance + interceptors
│       ├── context/            # Auth & Toast providers
│       ├── components/         # Reusable UI components
│       ├── pages/              # 9 application pages
│       └── utils/              # Helpers & constants
└── nginx/                      # Production reverse proxy
    └── default.conf
```

---

## 🛠️ Getting Started

### Prerequisites

- **Node.js** >= 18
- **PostgreSQL** >= 14 (or Docker)
- **npm** >= 9

### Option 1: Run with Docker (Recommended)

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/Project-Mgt.git
cd Project-Mgt

# Start all services
docker-compose up --build

# Seed demo data (in a new terminal)
docker exec -it project-mgt-server npm run seed
```

### Option 2: Run Locally

#### 1. Start PostgreSQL

Make sure PostgreSQL is running locally on port 5432. Create a database:

```sql
CREATE DATABASE project_mgt;
```

#### 2. Start the Backend

```bash
cd server
npm install
cp .env.example .env    # Edit .env with your DB credentials
npm run dev             # Starts on http://localhost:5000
```

#### 3. Seed Demo Data

```bash
cd server
npm run seed
```

#### 4. Start the Frontend

```bash
cd client
npm install
npm run dev             # Starts on http://localhost:5173
```

---

## 🔑 Demo Accounts

After running the seeder, you can log in with:

| Email | Password | Role |
|-------|----------|------|
| admin@demo.com | Password123! | Admin |
| manager@demo.com | Password123! | Manager |
| member@demo.com | Password123! | Member |

---

## 📡 API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register new user |
| POST | `/login` | Login & get tokens |
| POST | `/refresh` | Refresh access token |
| POST | `/logout` | Invalidate refresh token |
| GET | `/me` | Get current user |

### Projects (`/api/projects`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List user's projects |
| POST | `/` | Create project (Manager/Admin) |
| GET | `/:id` | Project details |
| PUT | `/:id` | Update project |
| DELETE | `/:id` | Delete project |
| GET | `/:id/stats` | Project statistics |
| POST | `/:id/members` | Add member |
| DELETE | `/:id/members/:userId` | Remove member |

### Tasks (`/api/projects/:projectId/tasks`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List tasks (with filters) |
| POST | `/` | Create task |
| GET | `/:id` | Task details |
| PUT | `/:id` | Update task |
| PATCH | `/:id/status` | Update status (Kanban) |
| PATCH | `/:id/assign` | Assign task |
| DELETE | `/:id` | Delete task |

### Comments (`/api/tasks/:taskId/comments`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List comments |
| POST | `/` | Add comment |
| PUT | `/:id` | Edit comment |
| DELETE | `/:id` | Delete comment |

### Dashboard (`/api/dashboard`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | User statistics |
| GET | `/activity` | Recent activity feed |

---

## 🔒 Security Features

- **Password Hashing** — bcrypt with 12 salt rounds
- **JWT Tokens** — Short-lived access (15m) + long-lived refresh (7d)
- **Rate Limiting** — 100 requests / 15 minutes per IP
- **Helmet** — Secure HTTP headers
- **CORS** — Configured origin restrictions
- **Input Validation** — express-validator on all endpoints
- **Role-Based Access** — Admin > Manager > Member permissions

---

## 🐳 Docker Configuration

The `docker-compose.yml` defines three services:

- **postgres** — PostgreSQL 16 with persistent volume and health checks
- **server** — Node.js Express API with hot-reload via nodemon
- **client** — React Vite dev server with HMR

---

## 📜 License

MIT License — feel free to use this project for learning and reference.

---

Built with ❤️ using React, Node.js, Express, PostgreSQL, and Docker.
