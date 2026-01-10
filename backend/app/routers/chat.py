"""Chat endpoint for agent interactions."""

from fastapi import APIRouter, HTTPException, Depends, status
from datetime import datetime
from sqlalchemy.orm import Session
import logging

from app.models.schemas import ChatRequest, ChatResponse, ChatHistoryResponse
from app.db.session import get_db
from app.services.agent_service import AgentService
from app.services.llm_service import get_ollama_service
from app.models.database import ChatMessage as ChatMessageModel

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/agents", tags=["chat"])


@router.get("/{agent_id}/messages", response_model=ChatHistoryResponse)
async def get_messages(
    agent_id: str,
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    """
    Get chat history for an agent with pagination.

    Args:
        agent_id: The ID of the agent
        limit: Maximum number of messages to return
        offset: Number of messages to skip (for pagination)
        db: Database session

    Returns:
        ChatHistoryResponse with message list

    Raises:
        HTTPException: 404 if agent not found
    """
    # Verify agent exists
    service = AgentService(db)
    agent = service.get_by_id(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail=f"Agent {agent_id} not found")

    # Get total count
    total = db.query(ChatMessageModel).filter(ChatMessageModel.agent_id == agent_id).count()

    # Get messages ordered by timestamp (oldest first for display)
    messages = (
        db.query(ChatMessageModel)
        .filter(ChatMessageModel.agent_id == agent_id)
        .order_by(ChatMessageModel.timestamp.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return ChatHistoryResponse(
        messages=messages,
        total=total,
    )


@router.post("/{agent_id}/chat", response_model=ChatResponse)
async def send_message(
    agent_id: str,
    request: ChatRequest,
    db: Session = Depends(get_db),
):
    """
    Send a message to an agent and get a response.

    Args:
        agent_id: The ID of the agent to message
        request: ChatRequest containing user_message
        db: Database session

    Returns:
        ChatResponse with assistant response

    Raises:
        HTTPException: 404 if agent not found, 503 if LLM service unavailable, 500 for database errors
    """
    # Verify agent exists
    service = AgentService(db)
    agent = service.get_by_id(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail=f"Agent {agent_id} not found")

    user_message = request.user_message

    logger.info(f"[Agent {agent_id}] User message: {user_message}")

    try:
        # Get LLM service and generate response
        llm_service = await get_ollama_service()
        assistant_response = await llm_service.generate_response(user_message)

        if not assistant_response:
            logger.error(f"[Agent {agent_id}] LLM service returned empty response")
            raise HTTPException(
                status_code=503,
                detail="LLM service unavailable. Make sure Ollama is running: ollama serve",
            )

        logger.info(f"[Agent {agent_id}] Llama3 response: {assistant_response}")

        # Save user message to database
        user_msg = ChatMessageModel(
            agent_id=agent_id,
            author='user',
            text=user_message,
            timestamp=datetime.utcnow()
        )
        db.add(user_msg)

        # Save assistant response to database
        assistant_msg = ChatMessageModel(
            agent_id=agent_id,
            author='assistant',
            text=assistant_response,
            timestamp=datetime.utcnow()
        )
        db.add(assistant_msg)
        db.commit()

        return ChatResponse(
            user_message=user_message,
            assistant_response=assistant_response,
            timestamp=datetime.utcnow().isoformat() + 'Z',
        )
    except HTTPException:
        # Re-raise HTTP exceptions (404, 503)
        db.rollback()
        raise
    except Exception as e:
        # Handle database or other unexpected errors
        logger.error(f"[Agent {agent_id}] Error processing message: {str(e)}")
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to process message. Please try again.",
        )
