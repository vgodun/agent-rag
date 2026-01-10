"""API router for agent activation in channels."""

from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session

from app.models.schemas import ActivationRequest, DeactivationRequest, ActivationResponse
from app.db.session import get_db
from app.services.agent_service import AgentService

router = APIRouter()


@router.post("/{agent_id}/activate", response_model=ActivationResponse)
async def activate_agent(
    agent_id: str,
    request: ActivationRequest,
    db: Session = Depends(get_db),
):
    """Activate an agent in a specific Slack channel.
    
    Args:
        agent_id: Agent ID
        request: Activation request with channel_id
        db: Database session
        
    Returns:
        ActivationResponse: Activation status
        
    Raises:
        HTTPException: 404 if agent not found
    """
    service = AgentService(db)
    agent = service.get_by_id(agent_id)
    
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")
    
    activation = service.activate(agent_id, request.channel_id)
    
    if not activation:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to activate agent")
    
    return ActivationResponse(
        agent_id=agent_id,
        channel_id=request.channel_id,
        status="activated",
        message=f"Agent activated in channel {request.channel_id}",
    )


@router.post("/{agent_id}/deactivate", response_model=ActivationResponse)
async def deactivate_agent(
    agent_id: str,
    request: DeactivationRequest,
    db: Session = Depends(get_db),
):
    """Deactivate an agent from a specific Slack channel.
    
    Args:
        agent_id: Agent ID
        request: Deactivation request with channel_id
        db: Database session
        
    Returns:
        ActivationResponse: Deactivation status
        
    Raises:
        HTTPException: 404 if agent not found
    """
    service = AgentService(db)
    agent = service.get_by_id(agent_id)
    
    if not agent:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agent not found")
    
    activation = service.deactivate(agent_id, request.channel_id)
    
    if not activation:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to deactivate agent")
    
    return ActivationResponse(
        agent_id=agent_id,
        channel_id=request.channel_id,
        status="deactivated",
        message=f"Agent deactivated from channel {request.channel_id}",
    )
