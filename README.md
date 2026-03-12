# TaskFlow API

A production-grade Task & Project Management REST API built with Node.js, Express, MongoDB, and Redis.

## Architecture

```
src/
├── config/          # Environment, database, Redis configuration
├── middleware/       # Auth, validation, error handling, rate limiting
├── modules/         # Feature modules (auth, users, projects, tasks)
│   └── [module]/    # controller → service → model separation
└── utils/           # Logger, ApiError, pagination helper
```

**Key patterns:**
- Controller → Service → Model layered architecture
- Centralized error handling with custom `ApiError` class
- JWT authentication with access + refresh token rotation
- Request validation via Joi schemas
- Role-based access control (project owner vs. member)
- Reusable pagination & filtering utility
- Redis-backed rate limiting
- Structured logging with Winston

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20+ |
| Framework | Express.js |
| Database | MongoDB + Mongoose ODM |
| Cache | Redis (rate limiting) |
| Auth | JWT (access + refresh tokens) |
| Validation | Joi |
| Testing | Jest + Supertest + mongodb-memory-server |
| Docs | Swagger/OpenAPI |
| Containerization | Docker + Docker Compose |
| CI | GitHub Actions |
| Logging | Winston |

## Getting Started

### Prerequisites
- Node.js 20+
- MongoDB 6+ (or Docker)
- Redis 7+ (or Docker)

### Local Development

```bash
# Install dependencies
npm install

# Copy env file and configure
cp .env.example .env

# Start development server
npm run dev
```

### Docker

```bash
docker-compose up --build
```

This starts the API, MongoDB, and Redis together.

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login (returns JWT tokens) |
| POST | `/api/v1/auth/refresh` | Refresh access token |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/me` | Get current user profile |
| PATCH | `/api/v1/users/me` | Update profile |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/projects` | Create project |
| GET | `/api/v1/projects` | List projects (paginated, filterable) |
| GET | `/api/v1/projects/:id` | Get project by ID |
| PATCH | `/api/v1/projects/:id` | Update project |
| DELETE | `/api/v1/projects/:id` | Delete project |
| POST | `/api/v1/projects/:id/members` | Add member |
| DELETE | `/api/v1/projects/:id/members/:userId` | Remove member |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/tasks` | Create task (linked to project) |
| GET | `/api/v1/tasks` | List tasks (filter by status, priority, assignee, project) |
| GET | `/api/v1/tasks/:id` | Get task by ID |
| PATCH | `/api/v1/tasks/:id` | Update task |
| DELETE | `/api/v1/tasks/:id` | Delete task |

### Swagger Docs

Once running, visit: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

Tests use `mongodb-memory-server` — no external MongoDB required.

## Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm test` | Run integration tests |
| `npm run lint` | Lint with ESLint |
| `npm run format` | Format with Prettier |

## License

MIT
