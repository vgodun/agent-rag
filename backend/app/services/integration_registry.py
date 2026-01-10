"""Integration registry service.

Provides a catalog of available integrations with basic metadata
used by the frontend selector and validation logic.
"""

from typing import List, Dict


# Static catalog for MVP. In future, load from config or DB.
_INTEGRATIONS: List[Dict] = [
    {
        "key": "rag",
        "name": "RAG (Retrieval Augmented Generation)",
        "description": "Enable knowledge retrieval over Slack messages via embeddings (Ollama + Qdrant).",
        "requiresAuth": False,
        "enabledByDefault": True,
    },
    {
        "key": "calendar",
        "name": "Google Calendar",
        "description": "Create and manage calendar events from Slack conversations.",
        "requiresAuth": True,
        "enabledByDefault": False,
    },
    {
        "key": "trello",
        "name": "Trello",
        "description": "Create and track tasks/cards in Trello directly from Slack.",
        "requiresAuth": True,
        "enabledByDefault": False,
    },
]


def list_integrations() -> List[Dict]:
    """Return the catalog of available integrations."""
    return _INTEGRATIONS
