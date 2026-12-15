# Civic Issue Reporter

An AI-assisted full-stack platform for reporting, assigning, tracking and resolving local civic issues. Citizens submit reports with photos and locations, officers manage assigned work, and administrators coordinate civic services through a role-based dashboard.

## Features

| Citizen | Officer | Administrator |
|---|---|---|
| Report issues with images and map locations | View assigned and overdue issues | Manage officers, categories and departments |
| AI-assisted category and priority suggestions | Update issue status | Assign issues to officers and departments |
| Track history, verify or reopen resolved issues | Monitor workload and resolution metrics | Monitor system-wide analytics and SLA escalation |
| Receive notifications | Receive notifications | Receive notifications |

- Local AI classification using Ollama and Qwen 2.5, with keyword-based fallback.
- JWT authentication, role-based authorization and BCrypt password hashing.
- Protected JPEG/PNG uploads, pagination, search and filtering.
- Scheduled overdue-issue escalation and persistent status history.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Axios, React Router, Leaflet, Recharts |
| Backend | Java 21, Spring Boot, Spring Security, Spring Data JPA, Maven |
| Database | PostgreSQL 16 |
| AI | Ollama, qwen2.5:3b |
| Deployment | Docker Compose, Nginx |
| API documentation | Swagger / OpenAPI |

## System architecture

![System architecture](docs/diagrams/architecture.png)

Nginx serves the React application and proxies API requests to Spring Boot. The backend manages authentication, business logic, persistence, AI inference and image access. Only the frontend port is published to the host.

## Database design

![Database ER diagram](docs/diagrams/er-diagram.png)

The seven tables are `users`, `issues`, `categories`, `departments`, `status_history`, `notifications` and `officer_categories`. The last table implements the many-to-many officer/category relationship. Department and officer assignments are optional. PK = primary key, FK = foreign key, UQ = unique, NN = not null.

## Issue lifecycle

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> ASSIGNED
    OPEN --> REJECTED
    ASSIGNED --> IN_PROGRESS
    ASSIGNED --> REJECTED
    IN_PROGRESS --> RESOLVED
    RESOLVED --> VERIFIED
    RESOLVED --> REOPENED
    VERIFIED --> REOPENED
    REOPENED --> IN_PROGRESS
```

Assignment may occur automatically or through administration. Citizens verify or reopen their own resolved issues. The scheduler flags eligible overdue issues and sends notifications.

## Getting started with Docker

### Prerequisites

- Git and Docker Desktop (Docker Compose v2 or newer)
- Internet access for initial image, dependency and AI model downloads
- Sufficient disk space and memory for PostgreSQL, Java and local AI inference

### Fresh installation (Windows PowerShell)

```powershell
git clone https://github.com/AdityaSumbe/civic-issue-reporter.git
cd civic-issue-reporter
Copy-Item .env.example .env
```

For a fresh installation, create a new database volume:

```powershell
docker volume create civic-issue-reporter_postgres_data
New-Item -ItemType Directory -Force uploads
```

Generate a random Base64 JWT secret in PowerShell:

```powershell
$bytes = New-Object byte[] 64
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
[Convert]::ToBase64String($bytes)
```

Privately edit `.env` and set a strong `POSTGRES_PASSWORD`, the generated `JWT_SECRET`, and a strong `ADMIN_PASSWORD` for initial administrator bootstrap. Never commit `.env` or generated secrets. Set `FRONTEND_PORT=8082` (or another free port). Keep `POSTGRES_VOLUME_NAME` consistent with the volume created above. Ensure the upload directory is writable by the backend container.

For an existing installation, retain the actual database volume, existing database password and image directory instead of creating a new volume. Back up the database and images before migration, and stop any other PostgreSQL container using that volume. PostgreSQL initialization variables do not reset an existing database password.

```powershell
docker compose config --quiet
docker compose up -d --build
docker compose ps -a
```

The first startup downloads the configured Ollama model. The `ollama-init` service should exit successfully; the other four services should remain running.

Open http://127.0.0.1:8082 and sign in with the configured administrator account, or register a citizen account.

```powershell
Invoke-RestMethod http://127.0.0.1:8082/actuator/health
```

Expected health status: `UP`. Adjust the URL if you selected another port.

### Configuration

| Variable | Purpose |
|---|---|
| POSTGRES_DB / POSTGRES_USER | Database name and username |
| POSTGRES_PASSWORD | Database password (required) |
| POSTGRES_VOLUME_NAME | Existing external Docker volume (required) |
| JWT_SECRET | Base64-encoded signing secret (required) |
| ADMIN_EMAIL / ADMIN_PASSWORD | Administrator bootstrap settings |
| OFFICER_EMAIL / OFFICER_PASSWORD | Optional officer bootstrap settings |
| OLLAMA_MODEL | Model name, defaults to qwen2.5:3b |
| UPLOAD_HOST_DIR | Persistent host image directory |
| FRONTEND_PORT | Host port; 8082 used in verified local deployment |
| SWAGGER_ENABLED | Swagger setting; disabled by default in Docker |
| DDL_AUTO | Hibernate schema mode, defaults to update |

Shell environment variables may override `.env` values. The Compose default port is 8080 unless configured otherwise.

### Common commands

```powershell
docker compose up -d
docker compose stop
docker compose logs -f backend
docker compose up -d --build
docker compose down
```

Run these from the repository root. Avoid `docker compose down -v` and volume pruning. Back up both the database and uploaded images.

## API overview

| Endpoint group | Purpose |
|---|---|
| `/api/auth` | Registration and login |
| `/api/issues` | Reporting, tracking, assignments and lifecycle |
| `/api/categories` | Category management and officer mappings |
| `/api/departments` | Department management |
| `/api/users/officers` | Officer management |
| `/api/notifications` | Notifications and read status |
| `/api/dashboard` | Role-based dashboard metrics |
| `/api/ai/suggestions` | AI suggestions |
| `/api/images` | Protected image upload and retrieval |

Protected endpoints require a bearer JWT and appropriate permissions. In local backend development with Swagger enabled, visit `http://localhost:8081/swagger-ui.html`. The default Docker Nginx configuration does not proxy Swagger paths.

## Repository structure

```text
backend/              Spring Boot application
frontend/             React application and Nginx configuration
docs/diagrams/        Architecture and database diagrams
docker-compose.yml    Full-stack local deployment
.env.example          Environment configuration template
```

## Security and deployment scope

This is a locally self-hosted portfolio application. The deployment binds the frontend to loopback, keeps database and AI ports private, and uses authenticated image access and role-based API authorization. It is not a public HTTPS deployment. Public deployment would require additional operational hardening, including TLS, rate limiting, managed secrets, migration tooling, backups and monitoring. AI suggestions may be inaccurate; local inference performance depends on hardware. Map tiles require network access.

## Future enhancements

- Automated integration and browser tests
- Versioned database migrations and improved concurrency controls
- Multilingual issue classification and improved AI evaluation
- Object storage, upload quotas and orphan cleanup
- Public deployment with HTTPS and operational monitoring

## Author

Aditya Sumbe — [GitHub](https://github.com/AdityaSumbe)

See the repository's `LICENSE` file for licensing information.
