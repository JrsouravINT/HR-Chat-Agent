from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import LoginRequest, SignupRequest, AuthResponse, UserProfile, UserRole
from app.db.sql_models import User
from app.utils.security import get_password_hash, verify_password, create_access_token
from app.deps import get_current_user
from app.utils.logger import logger
from uuid import UUID

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def signup(
    request: SignupRequest,
    db: Session = Depends(get_db)
):
    if request.password != request.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match"
        )
    
    # Check if user exists
    existing_user = db.query(User).filter(User.email == request.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
        
    hashed_password = get_password_hash(request.password)
    
    new_user = User(
        email=request.email, 
        hashed_password=hashed_password,
        role=UserRole.EMPLOYEE.value
    )
    
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        # Create access token
        access_token = create_access_token(data={"sub": new_user.email})
        
        return AuthResponse(
            access_token=access_token,
            token_type="bearer",
            user=UserProfile(
                id=UUID(new_user.id),
                email=new_user.email,
                role=UserRole(new_user.role),
                created_at=new_user.created_at
            )
        )
    except Exception as e:
        db.rollback()
        logger.error(f"Signup failed: {e}")
        raise HTTPException(status_code=500, detail="Signup failed")

@router.post("/login", response_model=AuthResponse)
async def login(
    request: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == request.email).first()
    
    if not user or not verify_password(request.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": user.email})
    
    return AuthResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserProfile(
            id=UUID(user.id),
            email=user.email,
            role=UserRole(user.role),
            created_at=user.created_at
        )
    )

@router.post("/logout")
async def logout(current_user: UserProfile = Depends(get_current_user)):
    return {"message": "Successfully logged out"}

@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(current_user: UserProfile = Depends(get_current_user)):
    return current_user
