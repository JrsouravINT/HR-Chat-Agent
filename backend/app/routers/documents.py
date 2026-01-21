from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import Dict, List
from uuid import uuid4, UUID
import io

from app.db.database import get_db
from app.db.models import DocumentUploadResponse, DocumentContentResponse, UserProfile, UserRole
from app.db.sql_models import PolicyDocument
from app.services.chroma_service import get_chroma_service, ChromaService
from app.services.document_service import get_document_service, DocumentService

from app.deps import get_current_user
from app.utils.logger import logger

router = APIRouter(prefix="/documents", tags=["Documents"])

@router.post("/upload", response_model=DocumentUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    current_user: UserProfile = Depends(get_current_user),
    db: Session = Depends(get_db),
    chroma_service: ChromaService = Depends(get_chroma_service)
):
    # RBAC Check
    if current_user.role != UserRole.HR_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR Administrators can upload documents"
        )


    allowed_extensions = ['.pdf', '.docx', '.doc', '.pptx', '.ppt', '.txt']
    file_extension = '.' + file.filename.split('.')[-1].lower()
    
    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed: {', '.join(allowed_extensions)}"
        )
    
    try:
        content_bytes = await file.read()
        doc_service = get_document_service(db, chroma_service)
        
        doc_id = doc_service.process_and_save(
            content_bytes=content_bytes,
            filename=file.filename,
            uploader_id=str(current_user.id)
        )
        
        return DocumentUploadResponse(
            doc_id=UUID(doc_id),
            file_name=file.filename,
            chunks_created=0, # We can update this to return actual count if needed
            message=f"Successfully uploaded {file.filename}"
        )
        
    except Exception as e:
        db.rollback()
        logger.error(f"Upload failed: {e}")
        if isinstance(e, ValueError):
            raise HTTPException(status_code=400, detail=str(e))
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


from app.db.models import PolicyDocument as PolicyDocumentSchema

@router.get("/", response_model=Dict[str, List[PolicyDocumentSchema]])
async def list_documents(
    current_user: UserProfile = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    docs = db.query(PolicyDocument).order_by(PolicyDocument.created_at.desc()).all()
    return {"documents": docs}


@router.get("/{doc_id}/content", response_model=DocumentContentResponse)
async def get_document_content(
    doc_id: UUID,
    current_user: UserProfile = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    doc = db.query(PolicyDocument).filter(PolicyDocument.id == str(doc_id)).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

@router.delete("/{doc_id}")
async def delete_document(
    doc_id: UUID,
    current_user: UserProfile = Depends(get_current_user),
    db: Session = Depends(get_db),
    chroma_service: ChromaService = Depends(get_chroma_service)
):
    # RBAC Check
    if current_user.role != UserRole.HR_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only HR Administrators can delete documents"
        )


    try:
        doc_id_str = str(doc_id)
        
        # Delete from Chroma
        chroma_service.delete_by_document(doc_id_str)
        
        # Delete from DB
        doc = db.query(PolicyDocument).filter(PolicyDocument.id == doc_id_str).first()
        if doc:
            db.delete(doc)
            db.commit()
            
        return {"message": f"Document {doc_id} deleted"}
        
    except Exception as e:
        db.rollback()
        logger.error(f"Delete failed: {e}")
        raise HTTPException(status_code=500, detail="Delete failed")

