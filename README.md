# TaskHub Pro

A full-featured **Jira-like task management system** with both team projects and **personal task / hobby management**, Google OAuth login, and in-app notifications.

## Stack

| Layer       | Tech                                                      |
|-------------|-----------------------------------------------------------|
| Backend     | Java 17, Spring Boot 3, Spring Security, JWT, JPA         |
| Frontend    | React 18, Vite, React Router, Axios, TailwindCSS          |
| Database    | PostgreSQL 14+                                            |
| Auth        | Google OAuth 2.0 + JWT                                    |
| Build tools | Maven (backend), npm + Vite (frontend)                    |
| Optional    | Docker / docker-compose                                   |

## Features

### Team / Project Management (Jira-like)
- Create and manage **Projects** (with members)
- **Kanban board** (TODO / IN_PROGRESS / IN_REVIEW / DONE)
- **Tasks** with priority, assignee, due date, labels, description
- **Comments** on tasks
- **Sub-tasks / Epics** (parent-child task linking)
- Filter & search tasks
- Activity history per task

### Personal Task Management
- Private tasks visible only to the owner
- Categories: **Work / Hobby / Health / Learning / Other**
- Recurring reminders (daily / weekly / custom)
- Personal goals & streaks
- Markdown notes per task

### Notifications
- In-app notification center (bell icon)
- Triggered on: task assignment, comment mention, due date approaching,
  status change, personal reminder
- Mark read / mark all read / delete
- (Pluggable email channel — stub provided)

### Authentication
- **Google Sign-In** (OAuth 2.0 ID-token verification on backend)
- Fallback **email + password** sign-up / sign-in
- JWT bearer tokens, refresh support
- Role-based access (USER / ADMIN)

---

## Quick Start

See **SETUP.md** for the full step-by-step guide (database, Google OAuth credentials, env vars, build & run).

```bash
# 1. Start Postgres (or use docker-compose up -d db)
# 2. Backend
cd backend && ./mvnw spring-boot:run
# 3. Frontend (new terminal)
cd frontend && npm install && npm run dev
# 4. Open http://localhost:5173
```

See **FILE_STRUCTURE.md** for what every file does.
