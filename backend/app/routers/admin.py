from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from uuid import UUID
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.db.models import EscalationResponse, EscalationReplyRequest, AnalyticsSummary, UserProfile
from app.db.sql_models import Escalation
from app.services.faq_service import get_faq_service
from app.middleware.rbac import require_hr_admin
from app.utils.logger import logger

router = APIRouter(prefix="/admin", tags=["Admin"])

# Using verify_admin (which checks HR role) or require_hr_admin
# Original code used verify_admin in dependency.
# app/deps.py verify_admin was checking Supabase. I might need to update deps.py verify_admin too or just use require_hr_admin from rbac.
# Let's use require_hr_admin from rbac as default for admin routes.

@router.get("/escalations", response_model=List[EscalationResponse])
async def get_escalations(
    status_filter: str = "pending",
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    try:
        query = db.query(Escalation).order_by(Escalation.created_at.desc())
        if status_filter != "all":
            query = query.filter(Escalation.status == status_filter)
            
        items = query.all()
        return [
            EscalationResponse(
                id=UUID(item.id),
                employee_id=UUID(item.employee_id),
                question=item.question,
                confidence=item.confidence,
                status=item.status,
                hr_reply=item.hr_reply,
                created_at=item.created_at
            ) for item in items
        ]
    except Exception as e:
        logger.error(f"Error: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch escalations")

@router.post("/escalations/{escalation_id}/reply")
async def reply_to_escalation(
    escalation_id: UUID,
    request: EscalationReplyRequest,
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    esc = db.query(Escalation).filter(Escalation.id == str(escalation_id)).first()
    if not esc:
        raise HTTPException(status_code=404, detail="Escalation not found")
        
    esc.hr_reply = request.hr_reply
    esc.status = "resolved"
    esc.resolved_by = str(current_user.id)
    esc.resolved_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Resolved"}

@router.get("/analytics/summary", response_model=AnalyticsSummary)
async def get_analytics_summary(
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    faq_service = get_faq_service()
    return faq_service.get_analytics_summary(db)
