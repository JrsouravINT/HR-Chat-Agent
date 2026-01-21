from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.models import ChatRequest, ChatResponse, UserProfile, SourceChunk
from app.services.rag_service import get_rag_service
from app.deps import get_current_user
from app.db.database import get_db
from app.utils.logger import logger

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.post("/ask", response_model=ChatResponse)
async def ask_question(
    request: ChatRequest,
    current_user: UserProfile = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        logger.info(f"Processing question from {current_user.email}: {request.question[:50]}...")
        
        rag_service = get_rag_service()
        result = rag_service.rag_answer(
            question=request.question,
            user_id=str(current_user.id),
            db=db
        )
        
        # Format source chunks
        chunks = [
            SourceChunk(
                text=c["text"],
                score=c["score"],
                doc_id=str(c["doc_id"])
            )
            for c in result["source_chunks"]
        ]
        
        return ChatResponse(
            answer=result["answer"],
            confidence=result["confidence"],
            source_chunks=chunks,
            escalated=result["escalated"],
            escalation_id=result.get("escalation_id")
        )
    except Exception as e:
        logger.error(f"Failed to process question: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process question: {str(e)}"
        )
