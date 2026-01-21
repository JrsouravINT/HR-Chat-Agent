from sqlalchemy.orm import Session
from uuid import uuid4
from typing import Optional

from app.db.sql_models import PolicyDocument
from app.services.chroma_service import ChromaService
from app.utils.document_processor import extract_content
from app.utils.text_splitter import split_documents_with_metadata
from app.utils.logger import logger

class DocumentService:
    def __init__(self, db: Session, chroma_service: ChromaService):
        self.db = db
        self.chroma_service = chroma_service

    def process_and_save(self, content_bytes: bytes, filename: str, uploader_id: str) -> str:
        """
        Processes a document: extracts content, splits into chunks, 
        indexes in ChromaDB, and saves to PostgreSQL.
        """
        # 1. Extract content
        full_text = extract_content(content_bytes, filename)
        
        if not full_text or len(full_text.strip()) < 50:
            raise ValueError(f"Insufficient or unextractable content in {filename}")
            
        doc_id = str(uuid4())
        
        # 2. Split into chunks for vector DB
        chunks_with_metadata = split_documents_with_metadata(full_text, doc_id)
        logger.info(f"Split {filename} into {len(chunks_with_metadata)} chunks")
        
        # 3. Prepare for Chroma
        texts = [chunk["text"] for chunk in chunks_with_metadata]
        ids = [chunk["chunk_id"] for chunk in chunks_with_metadata]
        metadatas = []
        for chunk in chunks_with_metadata:
            metadatas.append({
                "doc_id": doc_id,
                "chunk_index": chunk["chunk_index"],
                "file_name": filename,
                "title": filename
            })
            
        # 4. Add to Chroma
        self.chroma_service.add_texts(texts, metadatas, ids)
        
        # 5. Save to Postgres
        new_doc = PolicyDocument(
            id=doc_id,
            file_name=filename,
            content=full_text,
            uploaded_by=uploader_id
        )
        self.db.add(new_doc)
        self.db.commit()
        
        return doc_id

def get_document_service(db: Session, chroma_service: ChromaService) -> DocumentService:
    return DocumentService(db, chroma_service)
