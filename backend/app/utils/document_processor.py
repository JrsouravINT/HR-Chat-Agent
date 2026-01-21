import os
import io
import pdfplumber
import docx
from pptx import Presentation
from typing import BinaryIO, List, Dict, Any
from app.utils.logger import logger

def extract_text_from_pdf(file: BinaryIO) -> str:
    """Extract text and tables from PDF using pdfplumber."""
    text_content = []
    try:
        with pdfplumber.open(file) as pdf:
            for i, page in enumerate(pdf.pages):
                # Extract text
                page_text = page.extract_text()
                if page_text:
                    text_content.append(page_text)
                
                # Extract tables
                tables = page.extract_tables()
                for table in tables:
                    if table:
                        # Convert table to simple markdown-like string
                        table_str = "\n"
                        for row in table:
                            # Filter out None and join with |
                            row_str = "| " + " | ".join([str(cell).replace('\n', ' ') if cell is not None else "" for cell in row]) + " |"
                            table_str += row_str + "\n"
                        text_content.append(table_str)
        
        return "\n\n".join(text_content)
    except Exception as e:
        logger.error(f"pdfplumber extraction failed: {e}")
        raise Exception(f"Failed to extract PDF: {str(e)}")

def extract_text_from_docx(file: BinaryIO) -> str:
    """Extract text and tables from DOCX."""
    try:
        doc = docx.Document(file)
        text_parts = []
        
        # Extract from paragraphs
        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text_parts.append(paragraph.text)
        
        # Extract from tables
        for table in doc.tables:
            table_str = "\n"
            for row in table.rows:
                row_data = [cell.text.strip().replace('\n', ' ') for cell in row.cells]
                table_str += "| " + " | ".join(row_data) + " |\n"
            text_parts.append(table_str)
            
        return "\n\n".join(text_parts)
    except Exception as e:
        logger.error(f"DOCX extraction failed: {e}")
        raise Exception(f"Failed to extract DOCX: {str(e)}")

def extract_text_from_pptx(file: BinaryIO) -> str:
    """Extract text from PPTX slides."""
    try:
        prs = Presentation(file)
        text_parts = []
        
        for i, slide in enumerate(prs.slides):
            text_parts.append(f"--- Slide {i+1} ---")
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    if shape.text.strip():
                        text_parts.append(shape.text)
                
                # Table in PPTX
                if shape.has_table:
                    table_str = "\n"
                    for row in shape.table.rows:
                        row_data = [cell.text_frame.text.strip().replace('\n', ' ') for cell in row.cells]
                        table_str += "| " + " | ".join(row_data) + " |\n"
                    text_parts.append(table_str)
                    
        return "\n\n".join(text_parts)
    except Exception as e:
        logger.error(f"PPTX extraction failed: {e}")
        raise Exception(f"Failed to extract PPTX: {str(e)}")

def extract_text_from_txt(file: BinaryIO) -> str:
    """Read TXT file."""
    try:
        # Try different encodings
        content = file.read()
        for encoding in ['utf-8', 'latin-1', 'cp1252']:
            try:
                return content.decode(encoding)
            except:
                continue
        return content.decode('utf-8', errors='ignore')
    except Exception as e:
        logger.error(f"TXT extraction failed: {e}")
        raise Exception(f"Failed to extract TXT: {str(e)}")

def extract_content(file_bytes: bytes, filename: str) -> str:
    """Unified entry point for document extraction."""
    ext = os.path.splitext(filename)[1].lower()
    file_obj = io.BytesIO(file_bytes)
    
    logger.info(f"Extracting content from {filename} ({ext})")
    
    if ext == '.pdf':
        return extract_text_from_pdf(file_obj)
    elif ext in ['.docx', '.doc']:
        return extract_text_from_docx(file_obj)
    elif ext in ['.pptx', '.ppt']:
        return extract_text_from_pptx(file_obj)
    elif ext == '.txt':
        return extract_text_from_txt(file_obj)
    else:
        raise ValueError(f"Unsupported file format: {ext}")
