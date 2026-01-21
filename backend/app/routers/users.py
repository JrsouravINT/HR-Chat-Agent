from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from app.db.database import get_db
from app.db.models import UserProfile, UserRole, RoleAssignmentRequest
from app.db.sql_models import User
from app.middleware.rbac import require_super_admin
from app.utils.logger import logger

router = APIRouter(prefix="/users", tags=["User Management"])

@router.get("", response_model=List[UserProfile])
async def list_users(
    current_user: UserProfile = Depends(require_super_admin),
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    try:
        users = db.query(User).offset(skip).limit(limit).all()
        return [
            UserProfile(
                id=UUID(u.id),
                email=u.email,
                role=UserRole(u.role),
                created_at=u.created_at
            ) for u in users
        ]
    except Exception as e:
        logger.error(f"Error listing users: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch users")

@router.get("/{user_id}", response_model=UserProfile)
async def get_user(
    user_id: UUID,
    current_user: UserProfile = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    try:
        user = db.query(User).filter(User.id == str(user_id)).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
            
        return UserProfile(
            id=UUID(user.id),
            email=user.email,
            role=UserRole(user.role),
            created_at=user.created_at
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching user: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch user")

@router.patch("/{user_id}/role")
async def assign_role(
    user_id: UUID,
    request: RoleAssignmentRequest,
    current_user: UserProfile = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    # Prevent self-demotion
    if user_id == current_user.id and request.role != UserRole.SUPER_ADMIN:
        raise HTTPException(status_code=400, detail="Cannot demote yourself")
        
    user = db.query(User).filter(User.id == str(user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.role = request.role.value
    db.commit()
    
    logger.info(f"Role updated for {user.email} to {request.role.value}")
    return {"message": "Role updated"}

@router.delete("/{user_id}")
async def deactivate_user(
    user_id: UUID,
    current_user: UserProfile = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")

    # Assuming deactivate means 'delete' or 'reset to employee'
    # Let's delete for cleanliness in local setup, or just set to employee?
    # Original logic was "remove role", defaulting to employee.
    # So we set role to employee.
    
    user = db.query(User).filter(User.id == str(user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.role = UserRole.EMPLOYEE.value
    db.commit()
    
    return {"message": "User role reset to employee"}
