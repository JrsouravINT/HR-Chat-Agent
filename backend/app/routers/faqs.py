from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from uuid import UUID
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.db.models import FAQ as FAQModel, FAQStatus, UserProfile, FAQCreateRequest, FAQUpdateRequest
from app.db.sql_models import FAQ
from app.middleware.rbac import require_hr_admin
from app.deps import get_current_user
from app.utils.logger import logger

router = APIRouter(prefix="/faqs", tags=["FAQs"])

@router.get("", response_model=List[FAQModel])
async def list_faqs(
    db: Session = Depends(get_db),
    category: Optional[str] = None,
    status_filter: Optional[FAQStatus] = FAQStatus.ACTIVE,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    query = db.query(FAQ)
    if status_filter:
        query = query.filter(FAQ.status == status_filter.value)
    if category:
        query = query.filter(FAQ.category == category)
        
    # Order by frequency
    items = query.order_by(FAQ.frequency.desc()).offset(skip).limit(limit).all()
    
    return [
        FAQModel(
            id=UUID(item.id),
            question=item.question,
            answer=item.answer,
            frequency=item.frequency,
            category=item.category,
            last_asked=item.last_asked,
            created_at=item.created_at,
            updated_at=item.updated_at,
            status=FAQStatus(item.status),
            created_by=UUID(item.created_by) if item.created_by else None
        ) for item in items
    ]

@router.get("/{faq_id}", response_model=FAQModel)
async def get_faq(
    faq_id: UUID,
    db: Session = Depends(get_db)
):
    item = db.query(FAQ).filter(FAQ.id == str(faq_id)).first()
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
        
    item.frequency += 1
    item.last_asked = datetime.utcnow()
    db.commit()
    
    return FAQModel(
        id=UUID(item.id),
        question=item.question,
        answer=item.answer,
        frequency=item.frequency,
        category=item.category,
        last_asked=item.last_asked,
        created_at=item.created_at,
        updated_at=item.updated_at,
        status=FAQStatus(item.status),
        created_by=UUID(item.created_by) if item.created_by else None
    )

@router.post("", response_model=FAQModel)
async def create_faq(
    request: FAQCreateRequest,
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    new_faq = FAQ(
        question=request.question,
        answer=request.answer,
        category=request.category,
        created_by=str(current_user.id),
        status=FAQStatus.ACTIVE.value
    )
    db.add(new_faq)
    db.commit()
    db.refresh(new_faq)
    
    return FAQModel(
        id=UUID(new_faq.id),
        question=new_faq.question,
        answer=new_faq.answer,
        frequency=1,
        category=new_faq.category,
        created_at=new_faq.created_at,
        updated_at=new_faq.updated_at,
        status=FAQStatus.ACTIVE,
        created_by=UUID(new_faq.created_by)
    )

@router.patch("/{faq_id}", response_model=FAQModel)
async def update_faq(
    faq_id: UUID,
    request: FAQUpdateRequest,
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    item = db.query(FAQ).filter(FAQ.id == str(faq_id)).first()
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
        
    if request.question:
        item.question = request.question
    if request.answer:
        item.answer = request.answer
    if request.category:
        item.category = request.category
    if request.status:
        item.status = request.status.value
        
    item.updated_at = datetime.utcnow()
    db.commit()
    
    return FAQModel(
        id=UUID(item.id),
        question=item.question,
        answer=item.answer,
        frequency=item.frequency,
        category=item.category,
        last_asked=item.last_asked,
        created_at=item.created_at,
        updated_at=item.updated_at,
        status=FAQStatus(item.status),
        created_by=UUID(item.created_by) if item.created_by else None
    )

@router.delete("/{faq_id}")
async def delete_faq(
    faq_id: UUID,
    current_user: UserProfile = Depends(require_hr_admin),
    db: Session = Depends(get_db)
):
    item = db.query(FAQ).filter(FAQ.id == str(faq_id)).first()
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
        
    item.status = FAQStatus.ARCHIVED.value
    db.commit()
    
    return {"message": "Archived", "faq_id": str(faq_id)}
