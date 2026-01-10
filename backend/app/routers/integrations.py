"""Integrations router: exposes a catalog of available integrations."""

from fastapi import APIRouter

from app.models.schemas import IntegrationInfo, IntegrationListResponse
from app.services.integration_registry import list_integrations


router = APIRouter()


@router.get("/integrations", response_model=IntegrationListResponse)
def get_integrations() -> IntegrationListResponse:
    """List available integrations with metadata for UI selection."""
    items = [IntegrationInfo(**item) for item in list_integrations()]
    return IntegrationListResponse(items=items, total=len(items))
