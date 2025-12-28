<div align="center">

# 📋 RawmartApp Task Manager

**A modern, minimal task management application with authentication, ownership controls, and a responsive React interface.**

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## 🚀 Quick Start with Docker

```bash
# One command to run everything!
docker-compose up -d

# Access at http://localhost
```

📖 **[Full Docker Documentation →](README.DOCKER.md)**

---

## 📸 Screenshots

<div align="center">
<table>
<tr>
<td align="center"><strong>Application Overview</strong></td>
<td align="center"><strong>User Interface</strong></td>
</tr>
<tr>
<td><img src="images/1.png" alt="Screenshot 1" width="400"/></td>
<td><img src="images/2.png" alt="Screenshot 2" width="400"/></td>
</tr>
<tr>
<td align="center"><strong>Task Management</strong></td>
<td align="center"><strong>Authentication Flow</strong></td>
</tr>
<tr>
<td><img src="images/3.png" alt="Screenshot 3" width="400"/></td>
<td><img src="images/4.png" alt="Screenshot 4" width="400"/></td>
</tr>
</table>
</div>

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | Node.js, Express, Sequelize, JWT, bcrypt |
| **Frontend** | React + Vite, Axios, React Router |
| **Database** | MySQL (auto-sync via Sequelize) |

---

## 🚀 Getting Started

### Prerequisites
- **Option 1 (Docker - Recommended)**: Docker & Docker Compose
- **Option 2 (Manual)**: Node.js (v16+), MySQL Server, npm/yarn

---

### 🐳 **Option 1: Docker Setup (Recommended)**

#### Quick Start (Production)
```bash
# Clone the repository
git clone <your-repo-url>
cd rawmartapp-todo-app

# Start all services (MySQL, Backend, Frontend)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

**Access the application:**
- Frontend: http://localhost
- Backend API: http://localhost:4000
- MySQL: localhost:3306

#### Development with Docker
```bash
# Start only MySQL in Docker
docker-compose -f docker-compose.dev.yml up -d

# Then run backend & frontend locally (see Manual Setup below)
```

#### Useful Docker Commands
```bash
# Rebuild containers after code changes
docker-compose up -d --build

# View running containers
docker ps

# Stop and remove all containers + volumes
docker-compose down -v

# Access backend container shell
docker exec -it todo-backend sh

# View backend logs
docker logs todo-backend -f
```

---

### 💻 **Option 2: Manual Setup**

#### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Copy environment template
cp .env.example .env

# Install dependencies
npm install

# Start development server (with hot reload)
npm run dev

# Or start production server
npm start
```

> **Default MySQL Configuration:**
> ```
> host=127.0.0.1
> port=3306
> user=root
> password=123456
> ```

The backend automatically creates the database defined in `DB_NAME` before syncing the schema. Tables are managed via Sequelize ORM.

#### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Copy environment template
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

> The React app runs on Vite dev server (default: http://localhost:5173) and stores JWT tokens in `localStorage`. Axios interceptors automatically inject tokens into API calls.

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | `{ name, email, password }` | Register new user |
| `POST` | `/api/auth/login` | `{ email, password }` | Login & receive token |

### Tasks (Protected - Requires `Authorization: Bearer <token>`)

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/api/tasks` | `{ title, description?, status? }` | Create task |
| `GET` | `/api/tasks` | - | List user's tasks |
| `PUT` | `/api/tasks/:id` | `{ title?, description?, status? }` | Update task |
| `DELETE` | `/api/tasks/:id` | - | Delete task |

---

## 🎨 Frontend Features

| Route | Description |
|-------|-------------|
| `/register` | New user registration |
| `/login` | User authentication (stores token & redirects to `/tasks`) |
| `/tasks` | Protected route - displays user's tasks only |

### User Experience
- ✅ Create, update (status), and delete tasks directly from the list
- ✅ Loading states and error alerts during API calls
- ✅ Protected frontend routing with route guards
- ✅ Modern card-based layout with responsive spacing

---

## ⚙️ Environment Variables

### Docker Environment (docker-compose.yml)
All variables are pre-configured in docker-compose.yml with defaults. You can override them by creating a `.env` file in the root directory.

### Manual Setup

**Backend (.env)**
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | `4000` |
| `DB_NAME` | MySQL database name | `todo_app` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `123456` |
| `DB_HOST` | MySQL host address | `127.0.0.1` (use `db` for Docker) |
| `DB_PORT` | MySQL port | `3306` |
| `JWT_SECRET` | Secret key for JWT signing | - |

**Frontend (.env)**
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:4000/api` |

---

## 🐳 Docker Architecture

The Docker setup includes:
- **Multi-stage build** for frontend (build with Node, serve with Nginx)
- **MySQL 8.0** with persistent volumes
- **Health checks** to ensure database is ready before backend starts
- **Isolated network** for service communication
- **Production-optimized** configurations

**Container Services:**
- `todo-mysql` - MySQL 8.0 database
- `todo-backend` - Node.js Express API
- `todo-frontend` - Nginx serving React build

---

## 🔐 Security Features

- 🔒 **Password Hashing**: All passwords hashed with bcrypt before storage
- 🔒 **User Scoping**: Tasks are tied to `user_id`; queries always scoped to current user
- 🔒 **JWT Authentication**: Axios interceptors handle token injection automatically
- 🔒 **Protected Routes**: Both backend endpoints and frontend routes are guarded
- 🔒 **Input Validation**: Server-side validation with express-validator
- 🔒 **Security Headers**: Helmet, CORS, Rate Limiting, HPP protection
- 🔒 **XSS Protection**: Client-side input sanitization

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ using React & Node.js**

</div>

