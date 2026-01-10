"""SQLAlchemy models for database entities."""

from sqlalchemy import Column, String, JSON, Integer, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.base import Base
import uuid


class Agent(Base):
    """Agent database model."""

    __tablename__ = "agents"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: str = Column(String(128), nullable=False, index=True)
    type: str = Column(String(50), nullable=False, default="custom")  # 'custom' or 'template'
    creator_user_id: str = Column(String(50), nullable=False)
    config: dict = Column(JSON, nullable=False, default=dict)
    config_version: int = Column(Integer, nullable=False, default=1)
    active_channels: list = Column(JSON, nullable=False, default=list)  # List of channel IDs
    created_at: datetime = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    activations = relationship("AgentActivation", back_populates="agent", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Agent(id={self.id}, name={self.name}, type={self.type})>"


class AgentTemplate(Base):
    """Agent template database model."""

    __tablename__ = "agent_templates"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name: str = Column(String(128), nullable=False, index=True, unique=True)
    description: str = Column(String(500), nullable=True)
    default_config: dict = Column(JSON, nullable=False, default=dict)
    created_at: datetime = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __repr__(self) -> str:
        return f"<AgentTemplate(id={self.id}, name={self.name})>"


class AgentActivation(Base):
    """Agent activation in a channel."""

    __tablename__ = "agent_activations"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id: str = Column(String(36), ForeignKey("agents.id"), nullable=False, index=True)
    channel_id: str = Column(String(50), nullable=False)
    active: bool = Column(Boolean, nullable=False, default=True)
    updated_at: datetime = Column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    agent = relationship("Agent", back_populates="activations")

    def __repr__(self) -> str:
        return f"<AgentActivation(agent_id={self.agent_id}, channel_id={self.channel_id}, active={self.active})>"


class ChatMessage(Base):
    """Chat message between user and agent."""

    __tablename__ = "chat_messages"

    id: str = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_id: str = Column(String(36), ForeignKey("agents.id"), nullable=False, index=True)
    author: str = Column(String(20), nullable=False)  # 'user' or 'assistant'
    text: str = Column(String(4000), nullable=False)
    timestamp: datetime = Column(DateTime, nullable=False, default=datetime.utcnow, index=True)

    def __repr__(self) -> str:
        return f"<ChatMessage(id={self.id}, agent_id={self.agent_id}, author={self.author})>"
