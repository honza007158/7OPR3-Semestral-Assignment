### Databáze

```sql
CREATE DATABASE taskapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'taskapp'@'localhost' IDENTIFIED BY 'heslo';
GRANT ALL ON taskapp.* TO 'taskapp'@'localhost';
```

`application.properties`:

```properties
spring.datasource.url=jdbc:mariadb://localhost:3306/taskapp
spring.datasource.username=taskapp
spring.datasource.password=heslo
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
app.jwt.secret=<dlouhy-nahodny-retezec-min-32-znaku>
app.jwt.expiration-ms=3600000
```

### Datový model

- **AppUser**: `id`, `username` (unique), `passwordHash`, `role`
- **Task**: `id`, `title`, `description`, `done`, `createdAt`, `@ManyToOne(fetch = LAZY) AppUser owner`
- V `AppUser` lze přidat `@OneToMany(mappedBy = "owner") List<Task> tasks`, ale je to nepovinné. Vyhneš se tím problémům s JSON rekurzí.

### Struktura balíčků

```
cz.xxx.taskapp
├── config        SecurityConfig, CorsConfig
├── security      JwtService, JwtAuthFilter, UserDetailsServiceImpl
├── entity        AppUser, Task
├── repository    UserRepository, TaskRepository
├── dto           LoginRequest, RegisterRequest, AuthResponse, TaskDto
├── service       AuthService, TaskService
├── controller    AuthController, TaskController
└── exception     GlobalExceptionHandler
```

### Endpointy

| Metoda | URL | Přístup | Popis |
|---|---|---|---|
| POST | `/api/auth/register` | veřejný | registrace |
| POST | `/api/auth/login` | veřejný | vrátí JWT |
| GET | `/api/tasks` | přihlášený | úkoly aktuálního uživatele |
| POST | `/api/tasks` | přihlášený | vytvoření úkolu |
| PUT | `/api/tasks/{id}` | přihlášený, jen vlastník | úprava |
| DELETE | `/api/tasks/{id}` | přihlášený, jen vlastník | smazání |
| GET | `/api/admin/users` | role ADMIN | seznam uživatelů (ukázka rolí) |

### CORS

Frontend poběží na `http://localhost:5173` (Vite), backend na `:8080`. Povol origin `http://localhost:5173`, metody GET/POST/PUT/DELETE/OPTIONS a hlavičky `Authorization`, `Content-Type`.

### Na co si dát pozor

- hesla **jen hashovaná** (BCrypt), nikdy v plaintextu ani v odpovědích API
- JWT secret nedávat natvrdo do gitu (env proměnná nebo lokální properties)
- chráněné endpointy opravdu vracejí 401/403 bez tokenu
- uživatel nevidí a neupravuje cizí data
- relace mezi tabulkami funguje a je vidět v DB
- v README popsat spuštění backendu i frontendu