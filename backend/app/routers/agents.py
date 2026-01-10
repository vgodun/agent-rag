"""API router for agent management."""

from fastapi import APIRouter, HTTPException, Query, Depends, status
from typing import Optional
from sqlalchemy.orm import Session

from app.models.schemas import (
    AgentCreate,
    AgentUpdate,
    AgentResponse,
    AgentListResponse,
)
from app.db.session import get_db
from app.services.agent_service import AgentService

router = APIRouter()


@router.post("", response_model=AgentResponse, status_code=status.HTTP_201_CREATED)
async def create_agent(
    agent: AgentCreate,
    db: Session = Depends(get_db),
):
    """Create a new agent.
    
    Args:
        agent: Agent creation payload
        db: Database session
        
    Returns:
        AgentResponse: Created agent details
        
    Raises:
        HTTPException: If validation fails
    """
    try:
        service = AgentService(db)
        created_agent = service.create(agent, creator_user_id="system")
        return AgentResponse.model_validate(created_agent)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("", response_model=AgentListResponse)
async def list_agents(
    skip: int = Query(0, ge=0, description="Number of items to skip"),
    limit: int = Query(10, ge=1, le=100, description="Max items to return"),
    sort_by: str = Query("created_at", description="Field to sort by"),
    sort_dir: str = Query("desc", pattern="^(asc|desc)$", description="Sort direction"),
    filter: Optional[str] = Query(None, description="Filter by agent name"),
    db: Session = Depends(get_db),
):
    """List agents with pagination and filtering.
    
    Args:
        skip: Pagination offset
        limit: Pagination limit
        sort_by: Field to sort by (created_at, name, updated_at)
        sort_dir: Sort direction (asc, desc)
        filter: Filter text for agent name
        db: Database session
        
    Returns:
        AgentListResponse: Paginated list of agents
    """
    service = AgentService(db)
    agents, total = service.list(
        skip=skip,
        limit=limit,
        sort_by=sort_by,
        sort_dir=sort_dir,
        filter_text=filter,
    )
    
    items = [AgentResponse.model_validate(agent) for agent in agents]
    return AgentListResponse(items=items, total=total, skip=skip, limit=limit)


@router.get("/{agent_id}", response_model=AgentResponse)
async def get_agent(
    agent_id: str,
    db: Session = Depends(get_db),
):
    """Get a specific agent by ID.
    
    Args:
        agent_id: Agent ID
        db: Database session
        
    Returns:
        AgentResponse: Agent details
        
    Raises:
        HTTPException: 404 if agent not found
    """
    service = AgentService(db)
    agent = service.get_by_id(agent_id)
    
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")
    
    return AgentResponse.model_validate(agent)


@router.put("/{agent_id}", response_model=AgentResponse)
async def update_agent(
    agent_id: str,
    agent_update: AgentUpdate,
    db: Session = Depends(get_db),
):
    """Update an existing agent.
    
    Args:
        agent_id: Agent ID
        agent_update: Update payload
        db: Database session
        
    Returns:
        AgentResponse: Updated agent
        
    Raises:
        HTTPException: 404 if agent not found, 400 if validation fails
    """
    service = AgentService(db)
    agent = service.update(agent_id, agent_update)
    
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")
    
    return AgentResponse.model_validate(agent)


@router.delete("/{agent_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_agent(
    agent_id: str,
    db: Session = Depends(get_db),
):
    """Delete an agent.
    
    Args:
        agent_id: Agent ID
        db: Database session
        
    Raises:
        HTTPException: 404 if agent not found
    """
    service = AgentService(db)
    success = service.delete(agent_id)
    
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")
