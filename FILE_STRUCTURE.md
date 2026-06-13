# FILE_STRUCTURE.md — What every file does

```
taskhub-pro/
├── README.md                  Project overview & quick start
├── SETUP.md                   Detailed install / run / config guide
├── FILE_STRUCTURE.md          THIS file
├── docker-compose.yml         Optional: spins up Postgres + backend + frontend
│
├── backend/                   Spring Boot (Java 17) REST API
│   ├── pom.xml                Maven build descriptor & dependencies
│   ├── mvnw, mvnw.cmd         Maven wrapper (Unix / Windows)
│   ├── Dockerfile             Container image for backend
│   └── src/main/
│       ├── java/com/taskhub/
│       │   ├── TaskhubApplication.java        App entry point (main method)
│       │   │
│       │   ├── config/
│       │   │   ├── SecurityConfig.java        Spring Security filter chain, password encoder
│       │   │   ├── CorsConfig.java            Allowed origins / headers / methods
│       │   │   ├── JwtUtil.java               Sign + parse JWTs (HMAC-SHA256)
│       │   │   ├── OpenApiConfig.java         Swagger/OpenAPI metadata
│       │   │   └── DataSeeder.java            Seeds demo user/project on first boot
│       │   │
│       │   ├── security/
│       │   │   ├── JwtAuthFilter.java         Reads `Authorization: Bearer ...` per request
│       │   │   └── CurrentUser.java           Helper to fetch the logged-in User
│       │   │
│       │   ├── model/                         JPA entities (= DB tables)
│       │   │   ├── User.java                  users table (id, email, name, googleId, role, ...)
│       │   │   ├── Project.java               projects table
│       │   │   ├── ProjectMember.java         join table users <-> projects
│       │   │   ├── Task.java                  tasks table (status, priority, assignee, ...)
│       │   │   ├── Comment.java               comments on tasks
│       │   │   ├── PersonalTask.java          private tasks / hobby / goals
│       │   │   ├── Notification.java          in-app notifications
│       │   │   └── enums/                     Status, Priority, Category, Role enums
│       │   │
│       │   ├── repository/                    Spring Data JPA repositories
│       │   │   ├── UserRepository.java
│       │   │   ├── ProjectRepository.java
│       │   │   ├── TaskRepository.java
│       │   │   ├── CommentRepository.java
│       │   │   ├── PersonalTaskRepository.java
│       │   │   └── NotificationRepository.java
│       │   │
│       │   ├── service/                       Business logic
│       │   │   ├── AuthService.java           Register, login, JWT issuance
│       │   │   ├── GoogleOAuthService.java    Verifies Google ID token, upserts User
│       │   │   ├── ProjectService.java
│       │   │   ├── TaskService.java
│       │   │   ├── CommentService.java
│       │   │   ├── PersonalTaskService.java
│       │   │   ├── NotificationService.java   Creates notifications, fan-out helpers
│       │   │   └── ReminderScheduler.java     @Scheduled job: due-date reminders
│       │   │
│       │   ├── controller/                    REST endpoints (mapped under /api/**)
│       │   │   ├── AuthController.java        POST /auth/register, /auth/login, /auth/google
│       │   │   ├── UserController.java        /users/me
│       │   │   ├── ProjectController.java     CRUD /projects
│       │   │   ├── TaskController.java        CRUD /projects/{id}/tasks, status moves
│       │   │   ├── CommentController.java     /tasks/{id}/comments
│       │   │   ├── PersonalTaskController.java/personal-tasks
│       │   │   ├── NotificationController.java/notifications
│       │   │   └── HealthController.java      /health
│       │   │
│       │   ├── dto/                           Request / response payloads
│       │   │   ├── AuthDtos.java              LoginRequest, RegisterRequest, AuthResponse, GoogleLoginRequest
│       │   │   ├── ProjectDtos.java
│       │   │   ├── TaskDtos.java
│       │   │   ├── PersonalTaskDtos.java
│       │   │   ├── CommentDtos.java
│       │   │   └── NotificationDtos.java
│       │   │
│       │   └── exception/
│       │       ├── ApiException.java          Runtime exception with HTTP status
│       │       └── GlobalExceptionHandler.java@ControllerAdvice -> JSON error body
│       │
│       └── resources/
│           ├── application.yml                DB URL, JWT secret, Google client ID, etc.
│           └── logback-spring.xml             Logging config
│
└── frontend/                  React 18 SPA built with Vite
    ├── package.json           npm deps & scripts
    ├── vite.config.js         Vite + proxy to /api
    ├── index.html             HTML shell
    ├── tailwind.config.js     Tailwind theme
    ├── postcss.config.js      PostCSS plugins
    ├── .env.example           VITE_API_BASE_URL, VITE_GOOGLE_CLIENT_ID
    ├── Dockerfile             Container image for frontend
    └── src/
        ├── main.jsx                  React root + GoogleOAuthProvider
        ├── App.jsx                   Router & route guards
        ├── styles/index.css          Tailwind directives + global CSS
        │
        ├── api/
        │   └── client.js             Axios instance, attaches JWT, refreshes on 401
        │
        ├── context/
        │   ├── AuthContext.jsx       useAuth(): user, login, logout, googleLogin
        │   └── NotificationContext.jsx  polls /notifications, exposes unreadCount
        │
        ├── hooks/
        │   └── useApi.js             Tiny wrapper for axios + loading/error state
        │
        ├── components/
        │   ├── Navbar.jsx            Top bar + user menu + notification bell
        │   ├── Sidebar.jsx           Left navigation (Projects / Personal / Profile)
        │   ├── ProtectedRoute.jsx    Redirects to /login when not authed
        │   ├── KanbanBoard.jsx       Drag-and-drop board (4 columns)
        │   ├── TaskCard.jsx          Single card on the board
        │   ├── TaskModal.jsx         Create / edit task dialog
        │   ├── PersonalTaskList.jsx  List with filters + add form
        │   ├── NotificationBell.jsx  Bell with badge + dropdown panel
        │   └── GoogleLoginButton.jsx Wraps @react-oauth/google
        │
        └── pages/
            ├── Login.jsx             Sign in / register / Google
            ├── Dashboard.jsx         "My day" summary
            ├── Projects.jsx          List of projects + create
            ├── ProjectDetail.jsx     KanbanBoard for one project
            ├── PersonalTasks.jsx     Personal/hobby tasks
            ├── Notifications.jsx     Full notification history
            └── Profile.jsx           Account settings
```

## Database tables (auto-created by JPA)

| Table              | Key columns                                                  |
|--------------------|--------------------------------------------------------------|
| `users`            | id, email (uniq), password_hash, name, google_id, role, avatar_url, created_at |
| `projects`         | id, key (uniq), name, description, owner_id, created_at      |
| `project_members`  | project_id, user_id, role                                    |
| `tasks`            | id, project_id, title, description, status, priority, assignee_id, reporter_id, parent_id, due_date, position |
| `comments`         | id, task_id, author_id, body, created_at                     |
| `personal_tasks`   | id, owner_id, title, notes, category, status, due_date, recurrence, reminder_at |
| `notifications`    | id, user_id, type, title, body, link, read, created_at       |

## REST API summary

```
POST   /api/auth/register            { email, password, name }
POST   /api/auth/login               { email, password }
POST   /api/auth/google              { credential }          (Google ID token)
GET    /api/users/me

GET    /api/projects                 list my projects
POST   /api/projects                 create
GET    /api/projects/{id}
PUT    /api/projects/{id}
DELETE /api/projects/{id}
POST   /api/projects/{id}/members    { email }

GET    /api/projects/{id}/tasks
POST   /api/projects/{id}/tasks
PUT    /api/tasks/{id}
PATCH  /api/tasks/{id}/status        { status, position }
DELETE /api/tasks/{id}

GET    /api/tasks/{id}/comments
POST   /api/tasks/{id}/comments      { body }

GET    /api/personal-tasks
POST   /api/personal-tasks
PUT    /api/personal-tasks/{id}
DELETE /api/personal-tasks/{id}

GET    /api/notifications            ?unreadOnly=true
PATCH  /api/notifications/{id}/read
POST   /api/notifications/read-all
DELETE /api/notifications/{id}
```
