"""Agent service for database operations."""

from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc, and_
from datetime import datetime
import uuid

from app.models.database import Agent, AgentActivation
from app.models.schemas import AgentCreate, AgentUpdate, AgentResponse


class AgentService:
    """Service for agent CRUD operations."""

    def __init__(self, db: Session):
        """Initialize service with database session."""
        self.db = db

    def create(self, agent_create: AgentCreate, creator_user_id: str = "system") -> Agent:
        """Create a new agent."""
        agent = Agent(
            id=str(uuid.uuid4()),
            name=agent_create.name,
            type=agent_create.type,
            creator_user_id=creator_user_id,
            config=agent_create.config.model_dump() if hasattr(agent_create.config, "model_dump") else dict(agent_create.config),
            config_version=1,
            active_channels=[],
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        self.db.add(agent)
        self.db.commit()
        self.db.refresh(agent)
        return agent

    def get_by_id(self, agent_id: str) -> Optional[Agent]:
        """Get agent by ID."""
        return self.db.query(Agent).filter(Agent.id == agent_id).first()

    def list(
        self,
        skip: int = 0,
        limit: int = 10,
        sort_by: str = "created_at",
        sort_dir: str = "desc",
        filter_text: Optional[str] = None,
    ) -> tuple[List[Agent], int]:
        """List agents with pagination and filtering."""
        query = self.db.query(Agent)

        # Apply filter if provided
        if filter_text:
            query = query.filter(Agent.name.ilike(f"%{filter_text}%"))

        # Get total count before pagination
        total = query.count()

        # Apply sorting
        sort_column = getattr(Agent, sort_by, Agent.created_at)
        if sort_dir.lower() == "asc":
            query = query.order_by(asc(sort_column))
        else:
            query = query.order_by(desc(sort_column))

        # Apply pagination
        query = query.offset(skip).limit(limit)

        return query.all(), total

    def update(self, agent_id: str, agent_update: AgentUpdate) -> Optional[Agent]:
        """Update an agent."""
        agent = self.get_by_id(agent_id)
        if not agent:
            return None

        if agent_update.name is not None:
            agent.name = agent_update.name

        if agent_update.config is not None:
            agent.config = agent_update.config.model_dump() if hasattr(agent_update.config, "model_dump") else dict(agent_update.config)
            agent.config_version += 1

        agent.updated_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(agent)
        return agent

    def delete(self, agent_id: str) -> bool:
        """Delete an agent."""
        agent = self.get_by_id(agent_id)
        if not agent:
            return False

        self.db.delete(agent)
        self.db.commit()
        return True

    def activate(self, agent_id: str, channel_id: str) -> Optional[AgentActivation]:
        """Activate an agent in a channel."""
        agent = self.get_by_id(agent_id)
        if not agent:
            return None

        # Check if already activated
        existing = self.db.query(AgentActivation).filter(
            and_(AgentActivation.agent_id == agent_id, AgentActivation.channel_id == channel_id)
        ).first()

        if existing:
            existing.active = True
            existing.updated_at = datetime.utcnow()
        else:
            existing = AgentActivation(
                id=str(uuid.uuid4()),
                agent_id=agent_id,
                channel_id=channel_id,
                active=True,
                updated_at=datetime.utcnow(),
            )
            self.db.add(existing)

        # Update agent's active_channels list
        if channel_id not in agent.active_channels:
            agent.active_channels.append(channel_id)
            agent.updated_at = datetime.utcnow()

        self.db.commit()
        self.db.refresh(existing)
        return existing

    def deactivate(self, agent_id: str, channel_id: str) -> Optional[AgentActivation]:
        """Deactivate an agent from a channel."""
        agent = self.get_by_id(agent_id)
        if not agent:
            return None

        activation = self.db.query(AgentActivation).filter(
            and_(AgentActivation.agent_id == agent_id, AgentActivation.channel_id == channel_id)
        ).first()

        if activation:
            activation.active = False
            activation.updated_at = datetime.utcnow()
        else:
            activation = AgentActivation(
                id=str(uuid.uuid4()),
                agent_id=agent_id,
                channel_id=channel_id,
                active=False,
                updated_at=datetime.utcnow(),
            )
            self.db.add(activation)

        # Remove channel from agent's active_channels list
        if channel_id in agent.active_channels:
            agent.active_channels.remove(channel_id)
            agent.updated_at = datetime.utcnow()

        self.db.commit()
        if activation:
            self.db.refresh(activation)
        return activation
