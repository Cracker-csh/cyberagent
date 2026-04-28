"""
Chat and conversation routes for AI agent interaction
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse, JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from database.db import get_db, User, ChatSession, Message
from auth.auth import get_current_user
from agent.agent import CyberAgent
import json
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/chat", tags=["chat"])

# Request/Response models
class MessageCreate(BaseModel):
    """Model for creating a new message"""
    content: str = Field(..., min_length=1, max_length=5000, description="Message content")

    class Config:
        json_schema_extra = {
            "example": {
                "content": "How do I scan a target with nmap?"
            }
        }


class MessageResponse(BaseModel):
    """Model for message response"""
    id: int
    session_id: int
    role: str
    content: str
    timestamp: datetime

    class Config:
        from_attributes = True


class ChatSessionCreate(BaseModel):
    """Model for creating a new chat session"""
    title: Optional[str] = Field(None, max_length=255, description="Session title")

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Network Reconnaissance"
            }
        }


class ChatSessionResponse(BaseModel):
    """Model for chat session response"""
    id: int
    title: Optional[str]
    created_at: datetime
    updated_at: datetime
    message_count: Optional[int] = None

    class Config:
        from_attributes = True


# Global agent instance (can be optimized with connection pooling)
try:
    agent = CyberAgent()
    logger.info("[OK] CyberAgent initialized with Gemini API")
except Exception as e:
    logger.warning(f"Could not initialize CyberAgent: {e}")
    agent = None


@router.post("/session", response_model=ChatSessionResponse)
async def create_chat_session(
    session_data: ChatSessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new chat session for the user
    
    Parameters:
    - title: Optional session title
    
    Returns:
    - Created chat session information
    """
    db_session = ChatSession(
        user_id=current_user.id,
        title=session_data.title or f"Chat {datetime.now().strftime('%Y-%m-%d %H:%M')}"
    )
    
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    
    return db_session


@router.get("/sessions", response_model=List[ChatSessionResponse])
async def get_user_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all chat sessions for the current user
    
    Returns:
    - List of user's chat sessions (ordered by most recent)
    """
    sessions = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.updated_at.desc()).all()
    
    # Add message count to each session
    result = []
    for session in sessions:
        session_dict = {
            "id": session.id,
            "title": session.title,
            "created_at": session.created_at,
            "updated_at": session.updated_at,
            "message_count": len(session.messages)
        }
        result.append(ChatSessionResponse(**session_dict))
    
    return result


@router.post("/message/{session_id}")
async def send_message(
    session_id: int,
    message: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Send a message and get AI response (with streaming via SSE)
    
    Parameters:
    - session_id: Chat session ID
    - content: Message content
    
    Returns:
    - Streaming response with AI reply
    """
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI agent is not available. Check GEMINI_API_KEY configuration."
        )
    
    # Verify session belongs to user
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    # Load session history
    agent.load_session_history(session_id, db)
    
    # Stream response via Server-Sent Events
    async def generate():
        """Generator for streaming response"""
        try:
            for chunk in agent.stream_response(message.content, db, session_id, current_user.id):
                # Proper SSE format: "data: <payload>\n\n"
                yield f"data: {json.dumps({'content': chunk})}\n\n"
            
            # Send done signal
            yield f"data: {json.dumps({'done': True})}\n\n"
            
            # Update session timestamp
            session.updated_at = datetime.utcnow()
            db.commit()
            
        except Exception as e:
            logger.error(f"Streaming error: {str(e)}", exc_info=True)
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
    
    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        }
    )


@router.post("/message/{session_id}/sync")
async def send_message_sync(
    session_id: int,
    message: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Send a message and get AI response (non-streaming, synchronous)
    
    Parameters:
    - session_id: Chat session ID  
    - content: Message content
    
    Returns:
    - JSON response with complete AI reply
    """
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI agent is not available. Check GEMINI_API_KEY configuration."
        )
    
    # Verify session belongs to user
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    # Load session history
    agent.load_session_history(session_id, db)
    
    # Get complete response
    response_text = agent.get_response(message.content, db, session_id, current_user.id)
    
    # Update session timestamp
    session.updated_at = datetime.utcnow()
    db.commit()
    
    return JSONResponse(content={
        "role": "assistant",
        "content": response_text,
        "session_id": session_id
    })


@router.get("/history/{session_id}", response_model=List[MessageResponse])
async def get_chat_history(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get chat message history for a session
    
    Parameters:
    - session_id: Chat session ID
    
    Returns:
    - List of messages in the session (ordered by timestamp)
    """
    # Verify session belongs to user
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    messages = db.query(Message).filter(
        Message.session_id == session_id
    ).order_by(Message.timestamp).all()
    
    return messages


@router.delete("/session/{session_id}")
async def delete_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a chat session and all its messages
    
    Parameters:
    - session_id: Chat session ID
    
    Returns:
    - Success message
    """
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id
    ).first()
    
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found"
        )
    
    db.delete(session)
    db.commit()
    
    return {"message": "Session deleted successfully"}
