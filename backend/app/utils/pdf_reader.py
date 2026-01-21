"""
Document text extraction utilities for PDF and DOCX files.
"""
from typing import BinaryIO
import PyPDF2
import docx
from app.utils.logger import logger


def extract_text_from_pdf(file: BinaryIO) -> str:
    """
    Extract text content from PDF file.
    
    Args:
        file: Binary file object
        
    Returns:
        Extracted text content
        
    Raises:
        Exception: If PDF extraction fails
    """
    try:
        pdf_reader = PyPDF2.PdfReader(file)
        text_parts = []
        
        for page_num, page in enumerate(pdf_reader.pages):
            try:
                text = page.extract_text()
                if text.strip():
                    text_parts.append(text)
            except Exception as e:
                logger.warning(f"Failed to extract text from page {page_num}: {e}")
                continue
        
        full_text = "\n\n".join(text_parts)
        logger.info(f"Extracted {len(full_text)} characters from PDF")
        return full_text
        
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        raise Exception(f"Failed to extract text from PDF: {str(e)}")


def extract_text_from_docx(file: BinaryIO) -> str:
    """
    Extract text content from DOCX file.
    
    Args:
        file: Binary file object
        
    Returns:
        Extracted text content
        
    Raises:
        Exception: If DOCX extraction fails
    """
    try:
        doc = docx.Document(file)
        text_parts = []
        
        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text_parts.append(paragraph.text)
        
        # Also extract text from tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        text_parts.append(cell.text)
        
        full_text = "\n\n".join(text_parts)
        logger.info(f"Extracted {len(full_text)} characters from DOCX")
        return full_text
        
    except Exception as e:
        logger.error(f"DOCX extraction failed: {e}")
        raise Exception(f"Failed to extract text from DOCX: {str(e)}")


def extract_text(file: BinaryIO, filename: str) -> str:
    """
    Extract text from file based on extension.
    
    Args:
        file: Binary file object
        filename: Original filename with extension
        
    Returns:
        Extracted text content
        
    Raises:
        ValueError: If file type not supported
        Exception: If extraction fails
    """
    file_lower = filename.lower()
    
    if file_lower.endswith('.pdf'):
        return extract_text_from_pdf(file)
    elif file_lower.endswith('.docx'):
        return extract_text_from_docx(file)
    else:
        raise ValueError(f"Unsupported file type: {filename}. Only PDF and DOCX are supported.")
