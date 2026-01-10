"""API router for agent templates."""

from fastapi import APIRouter, HTTPException
from typing import List
from app.models.schemas import AgentTemplateResponse

router = APIRouter()

# Pre-built templates (in-memory for MVP, should be in DB for production)
TEMPLATES = [
    {
        "id": "tmpl-directors-meeting",
        "name": "Directors Meeting Agent",
        "description": "Organizes director meetings with calendar sync, notes, and attendee tracking",
        "category": "meeting",
        "default_config": {
            "command_prefix": "нарада",
            "integrations_enabled": ["rag", "calendar"],
            "rag_settings": {
                "top_k": 5,
                "temperature": 0.7,
                "system_prompt": "You are assisting in managing director meetings. Summarize action items and decisions.",
            },
            "calendar_settings": {
                "event_title_template": "Directors Meeting - {date}",
                "detect_participants": True,
            },
        },
        "required_integrations": ["rag", "calendar"],
        "example_commands": ["нарада", "board meeting"],
        "documentation_url": "",
        "created_by": "system",
        "is_public": True,
    },
    {
        "id": "tmpl-task-tracker",
        "name": "Task Tracker Agent",
        "description": "Creates and updates Trello tasks from Slack messages",
        "category": "task_management",
        "default_config": {
            "command_prefix": "таска",
            "integrations_enabled": ["rag", "trello"],
            "rag_settings": {
                "top_k": 3,
                "temperature": 0.5,
            },
            "trello_settings": {
                "default_list_id": "in_progress",
                "label_prefix": "slack",
            },
        },
        "required_integrations": ["rag", "trello"],
        "example_commands": ["таска", "create task"],
        "documentation_url": "",
        "created_by": "system",
        "is_public": True,
    },
]


@router.get("", response_model=List[AgentTemplateResponse])
async def list_templates():
    """List all available agent templates."""
    return TEMPLATES


@router.get("/{template_id}", response_model=AgentTemplateResponse)
async def get_template(template_id: str):
    """Get a specific template by ID."""
    template = next((t for t in TEMPLATES if t["id"] == template_id), None)
    if not template:
        raise HTTPException(status_code=404, detail=f"Template {template_id} not found")
    return template
