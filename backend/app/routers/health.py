"""Health check router for service status monitoring."""

from fastapi import APIRouter
import httpx
import time
from app.core.config import settings

router = APIRouter()


async def check_service(url: str, name: str, timeout: int = 5) -> dict:
    """Check if a service is healthy by making a request."""
    try:
        start = time.time()
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=timeout)
            latency = (time.time() - start) * 1000  # Convert to ms
            return {
                "service": name,
                "healthy": response.status_code < 400,
                "latency_ms": round(latency, 2),
                "status_code": response.status_code,
            }
    except Exception as e:
        return {
            "service": name,
            "healthy": False,
            "error": str(e),
            "latency_ms": None,
        }


@router.get("/health")
async def health_check():
    """
    Check health of all dependent services.
    
    Returns status of:
    - Ollama (LLM + embeddings)
    - Qdrant (vector database)
    - Slack connectivity
    """
    results = {
        "status": "healthy",
        "services": {},
    }

    # Check Ollama
    ollama_check = await check_service(
        f"{settings.OLLAMA_BASE_URL}/api/tags", "ollama"
    )
    results["services"]["ollama"] = ollama_check
    if not ollama_check["healthy"]:
        results["status"] = "degraded"

    # Check Qdrant
    qdrant_check = await check_service(
        f"{settings.QDRANT_URL}/health", "qdrant"
    )
    results["services"]["qdrant"] = qdrant_check
    if not qdrant_check["healthy"]:
        results["status"] = "degraded"

    # Check Slack tokens are configured
    slack_configured = bool(settings.SLACK_BOT_TOKEN and settings.SLACK_APP_TOKEN)
    results["services"]["slack"] = {
        "service": "slack",
        "healthy": slack_configured,
        "configured": slack_configured,
    }
    if not slack_configured:
        results["status"] = "degraded"

    # Check Database connectivity
    try:
        from app.db.session import SessionLocal
        db = SessionLocal()
        # Simple connectivity test - execute a trivial query
        db.execute("SELECT 1")
        db.close()
        results["services"]["database"] = {
            "service": "database",
            "healthy": True,
            "message": "Database connected",
        }
    except Exception as e:
        results["services"]["database"] = {
            "service": "database",
            "healthy": False,
            "error": str(e),
        }
        results["status"] = "unhealthy"

    return results


@router.get("/health/ready")
async def readiness_check():
    """Check if the service is ready to handle requests."""
    health = await health_check()
    
    # Service is ready if all critical services are healthy
    critical_services = ["ollama", "qdrant", "slack"]
    ready = all(
        health["services"].get(service, {}).get("healthy", False)
        for service in critical_services
    )
    
    return {
        "ready": ready,
        "status": health["status"],
    }
