# Task Manager — 7OPR3 Semestral Assignment

A full-stack Task Manager web application built with **Spring Boot**, **MariaDB**, and **React** for the 7OPR3 semestral assignment. It features stateless JWT authentication, role-based access control (`USER` / `ADMIN`), relational persistence between users and tasks, and a React SPA frontend.

---

## Tech Stack

### Backend (`Backend/`)
- **Java 17** & **Spring Boot 4.2.0**
- **Spring Security** with stateless **JWT** authentication (`jjwt` 0.13.0) & BCrypt password hashing
- **Spring Data JPA** + **MariaDB**
- **Springdoc OpenAPI** (Swagger UI)
- **JUnit** for unit & integration tests
- **Bruno** API collection (`Backend/bruno/`)

### Frontend (`Frontend/`)
- **React 19** + **Vite 8**
- **React Router DOM 7**
- **Axios** (with JWT interceptor)
- **Vitest** & **React Testing Library** for tests, **oxlint** for linting

---

## Project Structure

```text
.
├── Backend/                 # Spring Boot REST API + MariaDB Docker Compose + Bruno collection
│   ├── bruno/               # Bruno API request collection
│   ├── src/main/java/       # Entities (AppUser, Task), Security/JWT, Services, Controllers
│   ├── src/test/java/       # Repository, Security, Service, and API integration tests
│   ├── docker-compose.yml   # MariaDB container setup
│   ├── .env.example         # Backend environment variables template
│   └── pom.xml
├── Frontend/                # React + Vite SPA
│   ├── src/
│   │   ├── api/             # Axios client
│   │   ├── components/      # Navbar, ProtectedRoute
│   │   ├── context/         # AuthContext
│   │   └── pages/           # LoginPage, RegisterPage, TasksPage, AdminUsersPage
│   ├── .env.example         # Frontend environment variables template
│   └── package.json
└── assignment.txt           # Original assignment specification
```

---

## Getting Started

### Prerequisites
- **Java 17+**
- **Docker & Docker Compose** (for MariaDB)
- **Node.js 20+** & **npm**

### 1. Start the Database (MariaDB)

From `Backend/`:

```bash
cd Backend
cp .env.example .env
```

Update `.env` with your desired database credentials and a Base64-encoded `JWT_SECRET` (at least 32 bytes), then start MariaDB:

```bash
docker compose up -d
```

> **Note:** `Backend/src/main/resources/application.properties` also provides local defaults (`MARIADB_DATABASE=SemestralAssignment`, `MARIADB_USER=honza`, `MARIADB_PASSWORD=userpassword`, `MARIADB_PORT=3306`) if environment variables are not set.

### 2. Run the Backend

From `Backend/`:

```bash
# Linux / macOS
./mvnw spring-boot:run

# Windows (PowerShell / CMD)
.\mvnw.cmd spring-boot:run
```

The API starts on `http://localhost:8080`.
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- On startup, `DataSeeder` creates a default admin user if one does not exist:
  - **Username:** `admin`
  - **Password:** `admin123`
  - **Role:** `ADMIN`

### 3. Run the Frontend

From `Frontend/`:

```bash
cd Frontend
cp .env.example .env
npm install
npm run dev
```

The app starts on `http://localhost:5173` and connects to `VITE_API_URL` (default: `http://localhost:8080/api`).

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and receive a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/api/tasks` | Authenticated | List tasks owned by the current user |
| `POST` | `/api/tasks` | Authenticated | Create a new task for the current user |
| `PUT` | `/api/tasks/{id}` | Authenticated | Update a task owned by the current user |
| `DELETE` | `/api/tasks/{id}` | Authenticated | Delete a task owned by the current user |
| `GET` | `/api/admin/users` | `ROLE_ADMIN` | List all registered users |

---

## Running Tests

### Backend
```bash
cd Backend
.\mvnw.cmd test    # or ./mvnw test
```

### Frontend
```bash
cd Frontend
npm test
npm run lint
```
