# Slack RAG Agent Backend

Backend API for Slack RAG Agent with agent management system.

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI app entry point
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py           # Configuration settings
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py          # Pydantic request/response models
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── health.py           # Health check endpoints
│   │   ├── agents.py           # Agent CRUD endpoints
│   │   ├── agent_templates.py  # Agent template endpoints
│   │   └── agent_activation.py # Agent activation endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   ├── agent_service.py    # Agent business logic
│   │   ├── ollama_client.py    # Ollama integration
│   │   ├── qdrant_service.py   # Vector database integration
│   │   └── slack_bot.py        # Slack bot integration
│   └── tests/
│       ├── __init__.py
│       ├── unit/               # Unit tests
│       └── integration/        # Integration tests
├── pyproject.toml              # Project configuration and dependencies
├── Dockerfile                  # Docker image definition
└── README.md                   # This file
```

## Setup Instructions

### Prerequisites

- Python 3.11+
- uv package manager
- Docker (optional, for containerized development)

### Installation

1. **Clone the repository**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   uv sync
   ```

3. **Set up environment variables**:
   ```bash
   cp ../.env.example .env
   # Edit .env with your configuration
   ```

4. **Run the application**:
   ```bash
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

   The API will be available at `http://localhost:8000`

## API Documentation

### Health Check
- `GET /health` - Check service health status
- `GET /health/ready` - Readiness probe for Kubernetes

### Agents
- `GET /agents` - List all agents (paginated)
- `POST /agents` - Create a new agent
- `GET /agents/{id}` - Get specific agent details
- `PATCH /agents/{id}` - Update agent configuration
- `DELETE /agents/{id}` - Delete an agent

### Agent Activation
- `POST /agents/{id}/activate` - Activate agent in a channel
- `POST /agents/{id}/deactivate` - Deactivate agent from a channel

### Agent Templates
- `GET /agents/templates` - List all available templates
- `GET /agents/templates/{id}` - Get specific template details

Full API documentation available at `/docs` (Swagger UI)

## Docker Setup

### Build and Run

```bash
# Build backend image
docker build -t slack-rag-backend:latest .

# Run with docker-compose
cd ..
docker-compose up backend
```

## Code Quality

### Format Code
```bash
uv run black .
```

### Lint Code
```bash
uv run ruff check .
```

### Type Check
```bash
uv run mypy app
```

### Run Tests
```bash
uv run pytest app/tests/ -v --cov=app --cov-report=html
```

## Development Workflow

1. Create feature branch: `git checkout -b feature/my-feature`
2. Write tests first (TDD approach)
3. Implement feature
4. Run code quality checks: `black`, `ruff check`, `mypy`
5. Run tests: `pytest`
6. Create pull request

## Configuration

See `.env.example` for all available configuration options:

- `SLACK_BOT_TOKEN` - Slack bot token
- `SLACK_APP_TOKEN` - Slack app token
- `OLLAMA_BASE_URL` - Ollama service URL
- `QDRANT_URL` - Qdrant vector database URL
- `DATABASE_URL` - SQLite/PostgreSQL connection string
- `DEBUG` - Enable debug mode
- `LOG_LEVEL` - Logging level (DEBUG, INFO, WARNING, ERROR)

## Performance Targets

- RAG queries: p95 < 2s
- Calendar operations: p95 < 3s
- Trello operations: p95 < 5s
- API responses: p95 < 1s

## Contributing

Follow SOLID principles:
- **S**ingle Responsibility Principle
- **O**pen/Closed Principle
- **L**iskov Substitution Principle
- **I**nterface Segregation Principle
- **D**ependency Inversion Principle

Write tests for all new features. Maintain > 80% code coverage.

## License

See LICENSE file in repository root.
