import os
import sys
from pathlib import Path

# Add the backend directory to sys.path to allow imports
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent.parent
sys.path.append(str(backend_dir))

from sqlalchemy.orm import Session
from app.db.database import SessionLocal, engine
from app.db.sql_models import User
from app.services.chroma_service import get_chroma_service
from app.services.document_service import DocumentService
from app.utils.logger import logger

def ingest_samples():
    db = SessionLocal()
    chroma_service = get_chroma_service()
    doc_service = DocumentService(db, chroma_service)
    
    try:
        # Get a user to attribute the uploads to (e.g., the demo user)
        admin_user = db.query(User).filter(User.email == "demo@example.com").first()
        if not admin_user:
            logger.error("Admin user (demo@example.com) not found. Please run seed_demo_user.py first.")
            return
            
        uploader_id = admin_user.id
        
        # Path to the pdfs folder in the root
        pdfs_dir = backend_dir.parent / "pdfs"
        if not pdfs_dir.exists():
            logger.error(f"PDFs directory not found at {pdfs_dir}")
            return
            
        logger.info(f"Checking for documents in {pdfs_dir}")
        
        files_count = 0
        all_files = os.listdir(pdfs_dir)
        print(f"Found {len(all_files)} total files in directory.")
        
        for filename in all_files:
            file_path = pdfs_dir / filename
            if not file_path.is_file():
                continue
                
            # Basic extension check
            if not any(filename.lower().endswith(ext) for ext in ['.pdf', '.docx', '.doc', '.pptx', '.ppt', '.txt']):
                print(f"Skipping {filename}: unsupported extension")
                continue
                
            # Check if already ingested
            from app.db.sql_models import PolicyDocument
            existing = db.query(PolicyDocument).filter(PolicyDocument.file_name == filename).first()
            if existing:
                print(f"Skipping {filename}: already indexed in DB")
                continue
                
            print(f"Processing {filename}...")
            
            try:
                with open(file_path, "rb") as f:
                    content_bytes = f.read()
                    
                doc_id = doc_service.process_and_save(
                    content_bytes=content_bytes,
                    filename=filename,
                    uploader_id=uploader_id
                )
                files_count += 1
                print(f"Index Success: {filename} -> {doc_id}")
            except Exception as e:
                print(f"Index Failed: {filename} -> {e}")
                
        print(f"Ingestion complete. Total new documents indexed: {files_count}")

        
    finally:
        db.close()

if __name__ == "__main__":
    ingest_samples()
