# SETUP.md — Running TaskHub Pro locally

## 0. Prerequisites

Install the following on your machine:

| Tool        | Version (minimum) | Check                  |
|-------------|-------------------|------------------------|
| Java JDK    | 17                | `java -version`        |
| Maven       | 3.8 (or use the bundled wrapper `./mvnw`) | `mvn -v` |
| Node.js     | 18                | `node -v`              |
| npm         | 9                 | `npm -v`               |
| PostgreSQL  | 14                | `psql --version`       |
| Git         | any               | `git --version`        |

Optional: **Docker + docker-compose** to run Postgres without installing it.

---

## 1. Create the PostgreSQL database

```bash
# As the postgres super-user:
psql -U postgres

CREATE DATABASE taskhub;
CREATE USER taskhub WITH PASSWORD 'taskhub123';
GRANT ALL PRIVILEGES ON DATABASE taskhub TO taskhub;
\q
```

Or, with Docker:

```bash
docker compose up -d db
```

The first time the Spring Boot app boots it will auto-create all tables
(`spring.jpa.hibernate.ddl-auto=update`) and seed a few demo rows.

---

## 2. (Optional but recommended) Google OAuth credentials

1. Go to https://console.cloud.google.com/apis/credentials
2. **Create credentials → OAuth client ID → Web application**
3. Add Authorized JavaScript origins:
   - `http://localhost:5173`
4. Add Authorized redirect URIs:
   - `http://localhost:5173`
5. Copy the **Client ID** (you don't need the secret — we use ID-token flow)

If you skip this step you can still use email/password login; only the
"Sign in with Google" button will fail.

---

## 3. Backend configuration

Edit `backend/src/main/resources/application.yml` **or** export env vars:

| Variable               | Default                         | Purpose                |
|------------------------|---------------------------------|------------------------|
| `DB_URL`               | `jdbc:postgresql://localhost:5432/taskhub` | JDBC URL    |
| `DB_USER`              | `taskhub`                       | DB username            |
| `DB_PASSWORD`          | `taskhub123`                    | DB password            |
| `JWT_SECRET`           | (long random string)            | HMAC key for JWT       |
| `JWT_EXPIRATION_MS`    | `86400000` (24 h)               | Token TTL              |
| `GOOGLE_CLIENT_ID`     | *(paste yours)*                 | Validates Google JWTs  |
| `MAIL_HOST` / `MAIL_USER` / `MAIL_PASSWORD` | empty | Optional email channel |

Example:

```bash
export GOOGLE_CLIENT_ID=123456-abc.apps.googleusercontent.com
export JWT_SECRET=$(openssl rand -hex 64)
```

### Build & run backend

```bash
cd backend
./mvnw clean package         # or:  mvn clean package
./mvnw spring-boot:run
# Server: http://localhost:8081
# Health: http://localhost:8081/api/health
```

(Port is **8081** — not 8080 — to avoid collisions.)

---

## 4. Frontend configuration

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:

```
VITE_API_BASE_URL=http://localhost:8081/api
VITE_GOOGLE_CLIENT_ID=123456-abc.apps.googleusercontent.com
```

### Install & run frontend

```bash
npm install
npm run dev
# UI: http://localhost:5173
```

For a production build:

```bash
npm run build      # outputs dist/
npm run preview    # serves dist/ locally
```

---

## 5. First login

- Open http://localhost:5173
- Either click **Sign in with Google**, or
- Click **Create account** to register with email + password
- A demo project (`Demo Project`) is auto-seeded on first boot —
  drag cards across the Kanban board to test.

---

## 6. Common changes you may need

| What you want to change          | Where                                                |
|----------------------------------|------------------------------------------------------|
| Database name / credentials      | `backend/src/main/resources/application.yml`         |
| Backend port                     | `application.yml` → `server.port`                    |
| CORS allowed origins             | `backend/.../config/CorsConfig.java`                 |
| JWT TTL                          | env `JWT_EXPIRATION_MS` or `application.yml`         |
| Google client ID                 | env `GOOGLE_CLIENT_ID` + `.env` (`VITE_GOOGLE_CLIENT_ID`) |
| API base URL (frontend)          | `frontend/.env` → `VITE_API_BASE_URL`                |
| Notification poll interval       | `frontend/src/components/NotificationBell.jsx`       |
| Add a new task status            | `Task.Status` enum + `KanbanBoard.jsx` columns       |
| Disable auto-seed demo data      | `backend/.../config/DataSeeder.java`                 |
| Switch to MySQL                  | swap driver in `pom.xml` and `DB_URL`                |

---

## 7. Running with Docker (optional shortcut)

```bash
docker compose up --build
# Postgres on 5432, backend on 8081, frontend on 5173
```

---

## 8. Troubleshooting

- **`relation "users" does not exist`** — first boot didn't finish; check
  DB connection params, then restart.
- **Google login pops up then errors out** — `GOOGLE_CLIENT_ID` on backend
  and `VITE_GOOGLE_CLIENT_ID` on frontend must be identical.
- **CORS errors in browser** — make sure frontend origin is listed in
  `CorsConfig.java`.
- **`JWT signature does not match`** — restart both processes after
  changing `JWT_SECRET`; existing tokens become invalid.
