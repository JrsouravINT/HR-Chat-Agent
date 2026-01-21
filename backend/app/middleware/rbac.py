from fastapi import HTTPException, status, Depends
from functools import wraps
from typing import List
from app.db.models import UserRole, UserProfile
from app.deps import get_current_user
from app.utils.logger import logger

class PermissionError(HTTPException):
    def __init__(self, required_role: str):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Access denied. Required role: {required_role}"
        )

async def check_user_role(
    current_user: UserProfile,
    allowed_roles: List[UserRole]
) -> bool:
    if current_user.role not in allowed_roles:
        logger.warning(
            f"Permission denied for user {current_user.email} "
            f"(role: {current_user.role.value}, required: {[r.value for r in allowed_roles]})"
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Access denied. Required role: {[r.value for r in allowed_roles]}"
        )
    return True

def require_role(*allowed_roles: UserRole):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, current_user: UserProfile = Depends(get_current_user), **kwargs):
            await check_user_role(current_user, list(allowed_roles))
            return await func(*args, current_user=current_user, **kwargs)
        return wrapper
    return decorator

# Helpers
async def require_employee(current_user: UserProfile = Depends(get_current_user)) -> UserProfile:
    await check_user_role(current_user, [UserRole.EMPLOYEE, UserRole.HR_ADMIN, UserRole.SUPER_ADMIN])
    return current_user

async def require_hr_admin(current_user: UserProfile = Depends(get_current_user)) -> UserProfile:
    await check_user_role(current_user, [UserRole.HR_ADMIN, UserRole.SUPER_ADMIN])
    return current_user

async def require_super_admin(current_user: UserProfile = Depends(get_current_user)) -> UserProfile:
    await check_user_role(current_user, [UserRole.SUPER_ADMIN])
    return current_user

def is_super_admin(user: UserProfile) -> bool:
    return user.role == UserRole.SUPER_ADMIN

def can_manage_faqs(user: UserProfile) -> bool:
    return user.role in [UserRole.HR_ADMIN, UserRole.SUPER_ADMIN]

def can_resolve_escalations(user: UserProfile) -> bool:
    return user.role in [UserRole.HR_ADMIN, UserRole.SUPER_ADMIN]
