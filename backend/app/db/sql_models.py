from sqlalchemy import Column, String, Boolean, Float, Integer, DateTime, ForeignKey, Text
from sqlalchemy.dialects.sqlite import JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from .database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="employee")
    created_at = Column(DateTime, default=datetime.utcnow)

    generated_documents = relationship("PolicyDocument", back_populates="uploader")
    escalations = relationship("Escalation", foreign_keys="[Escalation.employee_id]", back_populates="employee")
    resolved_escalations = relationship("Escalation", foreign_keys="[Escalation.resolved_by]", back_populates="resolver")

class PolicyDocument(Base):
    __tablename__ = "policy_documents"

    id = Column(String, primary_key=True, default=generate_uuid)
    file_name = Column(String)
    content = Column(Text, nullable=True)  # Store extracted text/markdown
    uploaded_by = Column(String, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)


    uploader = relationship("User", back_populates="generated_documents")

class Escalation(Base):
    __tablename__ = "escalations"

    id = Column(String, primary_key=True, default=generate_uuid)
    employee_id = Column(String, ForeignKey("users.id"))
    question = Column(Text)
    confidence = Column(Float)
    status = Column(String, default="pending")  # pending, in_progress, resolved
    priority = Column(String, default="medium")
    category = Column(String, nullable=True)
    hr_reply = Column(Text, nullable=True)
    resolved_by = Column(String, ForeignKey("users.id"), nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    employee = relationship("User", foreign_keys=[employee_id], back_populates="escalations")
    resolver = relationship("User", foreign_keys=[resolved_by], back_populates="resolved_escalations")

class FAQ(Base):
    __tablename__ = "faqs"

    id = Column(String, primary_key=True, default=generate_uuid)
    question = Column(Text)
    answer = Column(Text)
    frequency = Column(Integer, default=1)
    category = Column(String, nullable=True)
    last_asked = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="active")
    created_by = Column(String, ForeignKey("users.id"), nullable=True)

class EmployeeQuery(Base):
    __tablename__ = "employee_queries"

    id = Column(String, primary_key=True, default=generate_uuid)
    employee_id = Column(String, ForeignKey("users.id"))
    question = Column(Text)
    answer = Column(Text)
    confidence = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
