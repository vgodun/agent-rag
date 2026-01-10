"""Pydantic models for API request/response schemas."""

from typing import Dict, List, Optional, Literal
from pydantic import BaseModel, Field
from datetime import datetime


# Agent Schemas
class AgentConfigCreate(BaseModel):
    """Configuration for creating an agent."""

    command_prefix: str = Field(..., min_length=1, max_length=50)
    integrations_enabled: List[Literal["rag", "calendar", "trello"]] = Field(
        default=["rag"]
    )
    rag_settings: Optional[Dict] = Field(default=None)
    calendar_settings: Optional[Dict] = Field(default=None)
    trello_settings: Optional[Dict] = Field(default=None)


class AgentCreate(BaseModel):
    """Request to create a new agent."""

    name: str = Field(..., min_length=1, max_length=100)
    type: Literal["custom", "template"] = "custom"
    config: AgentConfigCreate
    template_id: Optional[str] = None


class AgentUpdate(BaseModel):
    """Request to update an agent."""

    name: Optional[str] = Field(None, min_length=1, max_length=100)
    config: Optional[AgentConfigCreate] = None


class AgentResponse(BaseModel):
    """Response containing agent details."""

    id: str
    name: str
    type: str
    creator_user_id: str
    config: Dict
    config_version: int
    active_channels: List[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AgentListResponse(BaseModel):
    """Response for agent list with pagination."""

    items: List[AgentResponse]
    total: int
    skip: int
    limit: int


# Agent Template Schemas
class AgentTemplateResponse(BaseModel):
    """Response containing agent template details."""

    id: str
    name: str
    description: str
    category: str
    default_config: Dict
    required_integrations: List[str]
    example_commands: List[str]
    documentation_url: Optional[str]
    is_public: bool

    class Config:
        from_attributes = True


# Agent Activation Schemas
class ActivationRequest(BaseModel):
    """Request to activate an agent in a channel."""

    channel_id: str = Field(..., description="Slack channel ID")


class DeactivationRequest(BaseModel):
    """Request to deactivate an agent from a channel."""

    channel_id: str = Field(..., description="Slack channel ID")


class ActivationResponse(BaseModel):
    """Response after activating/deactivating an agent."""

    agent_id: str
    channel_id: str
    status: str
    message: str


# Error Response Schema
class ErrorResponse(BaseModel):
    """Standard error response."""

    error: str
    detail: Optional[str] = None
    status_code: int


# Integrations Schemas
class IntegrationInfo(BaseModel):
    """Integration metadata for selection UI."""

    key: Literal["rag", "calendar", "trello"]
    name: str
    description: str
    requiresAuth: bool = Field(description="Whether user credentials are required")
    enabledByDefault: bool = Field(default=False)


class IntegrationListResponse(BaseModel):
    """List of available integrations."""

    items: List[IntegrationInfo]
    total: int

# Chat Schemas
class ChatRequest(BaseModel):
    """Request to send a message to an agent."""

    user_message: str = Field(..., min_length=1, max_length=4000)


class ChatResponse(BaseModel):
    """Response from agent after processing a message."""

    user_message: str
    assistant_response: str
    timestamp: datetime


class ChatMessageResponse(BaseModel):
    """Single chat message."""

    id: str
    agent_id: str
    author: str
    text: str
    timestamp: datetime

    class Config:
        from_attributes = True


class ChatHistoryResponse(BaseModel):
    """List of chat messages."""

    messages: List[ChatMessageResponse]
    total: int
