from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.db.models import EscalationResponse, UserProfile, EscalationStatus, EscalationPriority, EscalationReplyRequest
from app.db.sql_models import Escalation
from app.middleware.rbac import require_hr_admin, require_employee
from app.deps import get_current_user
from app.utils.logger import logger

router = APIRouter(prefix="/escalations", tags=["Escalations"])

@router.get("", response_model=List[EscalationResponse])
async def list_escalations(
    current_user: UserProfile = Depends(get_current_user),
    db: Session = Depends(get_db),
    status_filter: Optional[EscalationStatus] = None,
    priority_filter: Optional[EscalationPriority] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    query = db.query(Escalation)
    
    if current_user.role.value == "employee":
        query = query.filter(Escalation.employee_id == str(current_user.id))
        
    if status_filter:
        query = query.filter(Escalation.status == status_filter.value)
    if priority_filter:
        query = query.filter(Escalation.priority == priority_filter.value)
        
    items = query.order_by(Escalation.created_at.desc()).offset(skip).limit(limit).all()
    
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

@router.get("/my", response_model=List[EscalationResponse])
async def get_my_escalations(
    current_user: UserProfile = Depends(require_employee),
    db: Session = Depends(get_db)
):
    items = db.query(Escalation).filter(
        Escalation.employee_id == str(current_user.id)
    ).order_by(Escalation.created_at.desc()).all()
    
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

@router.get("/{escalation_id}", response_model=EscalationResponse)
async def get_escalation(
    escalation_id: UUID,
    current_user: UserProfile = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(Escalation).filter(Escalation.id == str(escalation_id)).first()
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
        
    if current_user.role.value == "employee" and item.employee_id != str(current_user.id):
        raise HTTPException(status_code=403, detail="Forbidden")
        
    return EscalationResponse(
        id=UUID(item.id),
        employee_id=UUID(item.employee_id),
        question=item.question,
        confidence=item.confidence,
        status=item.status,
        hr_reply=item.hr_reply,
        created_at=item.created_at
    )

@router.patch("/{escalation_id}/assign")
async def assign_escalation(
    escalation_id: UUID,
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    item = db.query(Escalation).filter(Escalation.id == str(escalation_id)).first()
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
        
    item.status = EscalationStatus.IN_PROGRESS.value
    item.resolved_by = str(current_user.id)
    db.commit()
    
    return {"message": "Assigned"}

@router.patch("/{escalation_id}/resolve")
async def resolve_escalation(
    escalation_id: UUID,
    request: EscalationReplyRequest,
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    item = db.query(Escalation).filter(Escalation.id == str(escalation_id)).first()
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
        
    item.status = EscalationStatus.RESOLVED.value
    item.hr_reply = request.hr_reply
    item.resolved_by = str(current_user.id)
    item.resolved_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Resolved"}
