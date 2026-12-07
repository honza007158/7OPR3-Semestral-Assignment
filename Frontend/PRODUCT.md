# PRODUCT.md — Task Manager Frontend

## Product Truth
- **Purpose:** Simple, focused React SPA for the 7OPR3 semestral assignment, paired with the Spring Boot JWT backend (`http://localhost:8080/api`).
- **Audience & Mode:** Authenticated users signing in to view their personal tasks (**Operate** mode — scanability, clarity, and reliable state feedback over decoration).
- **Language:** English UI.
- **Core Flows:**
  1. Sign in (`/login`) and optional account registration (`/register`) via JWT.
  2. View authenticated user's tasks (`/tasks`) with loading, error, empty, and status states (`Done` / `Pending`), plus Log out.
- **Constraints:**
  - Restrained neutral palette with one crisp accent and semantic status colors.
  - Semantic HTML, accessible contrast (`>= 4.5:1`), visible `:focus-visible` outlines, and responsive layout across desktop and mobile.
