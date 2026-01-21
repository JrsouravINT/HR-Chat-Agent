"""
Pydantic models for request/response validation and database schemas.
"""
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from enum import Enum


# ============================================================================
# Enums
# ============================================================================

class UserRole(str, Enum):
    """User role enumeration."""
    EMPLOYEE = "employee"
    HR_ADMIN = "hr_admin"



class EscalationStatus(str, Enum):
    """Escalation status enumeration."""
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    RESOLVED = "resolved"


class EscalationPriority(str, Enum):
    """Escalation priority enumeration."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class FAQStatus(str, Enum):
    """FAQ status enumeration."""
    ACTIVE = "active"
    ARCHIVED = "archived"


# ============================================================================
# Database Models
# ============================================================================

class PolicyDocument(BaseModel):
    """Policy document metadata."""
    id: Optional[UUID] = None
    file_name: str
    content: Optional[str] = None
    uploaded_by: UUID
    created_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)



class EmployeeQuery(BaseModel):
    """Employee question and answer log."""
    id: Optional[UUID] = None
    employee_id: UUID
    question: str
    answer: str
    confidence: float
    source_chunks: List[Dict[str, Any]]
    created_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class Escalation(BaseModel):
    """Escalated query for HR review."""
    id: Optional[UUID] = None
    employee_id: UUID
    employee_email: Optional[str] = None
    question: str
    confidence: float
    status: EscalationStatus = EscalationStatus.PENDING
    priority: EscalationPriority = EscalationPriority.MEDIUM
    category: Optional[str] = None
    hr_reply: Optional[str] = None
    resolved_by: Optional[UUID] = None
    resolved_at: Optional[datetime] = None
    created_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class UserRoleModel(BaseModel):
    """User role assignment."""
    id: Optional[UUID] = None
    user_id: UUID
    role: UserRole
    assigned_by: Optional[UUID] = None
    assigned_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class FAQ(BaseModel):
    """Frequently Asked Question."""
    id: Optional[UUID] = None
    question: str
    answer: str
    frequency: int = 1
    category: Optional[str] = None
    last_asked: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    status: FAQStatus = FAQStatus.ACTIVE
    created_by: Optional[UUID] = None
    
    model_config = ConfigDict(from_attributes=True)


# ============================================================================
# Request/Response Models
# ============================================================================

class ChatRequest(BaseModel):
    """Request model for chat endpoint."""
    question: str = Field(..., min_length=1, max_length=1000)


class SourceChunk(BaseModel):
    """Source chunk metadata."""
    text: str
    score: float
    doc_id: str


class ChatResponse(BaseModel):
    """Response model for chat endpoint."""
    answer: str
    confidence: float
    source_chunks: List[SourceChunk]
    escalated: bool = False
    escalation_id: Optional[UUID] = None


class DocumentUploadResponse(BaseModel):
    """Response after document upload."""
    doc_id: UUID
    file_name: str
    chunks_created: int
    message: str

class DocumentContentResponse(BaseModel):
    """Extracted content of a document."""
    id: UUID
    file_name: str
    content: Optional[str]
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)



class EscalationResponse(BaseModel):
    """Escalation details for admin."""
    id: UUID
    employee_id: UUID
    question: str
    confidence: float
    status: str
    hr_reply: Optional[str]
    created_at: datetime


class EscalationReplyRequest(BaseModel):
    """HR reply to escalation."""
    hr_reply: str = Field(..., min_length=1)


class AnalyticsSummary(BaseModel):
    """Analytics dashboard data."""
    total_queries: int
    avg_confidence: float
    escalation_rate: float
    top_faqs: List[Dict[str, Any]]
    queries_per_day: List[Dict[str, Any]]


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    environment: str
    db_connected: bool
    vector_db_connected: bool
    llm_connected: bool


class UserProfile(BaseModel):
    """User profile information."""
    id: UUID
    email: str
    role: UserRole = UserRole.EMPLOYEE
    created_at: Optional[datetime] = None


class LoginRequest(BaseModel):
    """Login credentials."""
    email: str
    password: str


class SignupRequest(BaseModel):
    """Signup credentials."""
    email: str
    password: str
    confirm_password: str


class AuthResponse(BaseModel):
    """Authentication response."""
    access_token: str
    token_type: str = "bearer"
    user: UserProfile


class RoleAssignmentRequest(BaseModel):
    """Request to assign role to user."""
    user_id: UUID
    role: UserRole


class FAQCreateRequest(BaseModel):
    """Request to create FAQ."""
    question: str = Field(..., min_length=1, max_length=1000)
    answer: str = Field(..., min_length=1)
    category: Optional[str] = None


class FAQUpdateRequest(BaseModel):
    """Request to update FAQ."""
    question: Optional[str] = Field(None, min_length=1, max_length=1000)
    answer: Optional[str] = Field(None, min_length=1)
    category: Optional[str] = None
    status: Optional[FAQStatus] = None
