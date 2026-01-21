"""
Text chunking utility using RecursiveCharacterTextSplitter.
"""
from typing import List
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.config import settings
from app.utils.logger import logger


def split_text(
    text: str,
    chunk_size: int = None,
    chunk_overlap: int = None
) -> List[str]:
    """
    Split text into chunks using recursive character splitting.
    Preserves paragraph boundaries and semantic coherence.
    
    Args:
        text: Input text to split
        chunk_size: Maximum characters per chunk (default from config)
        chunk_overlap: Overlap between chunks (default from config)
        
    Returns:
        List of text chunks
    """
    if chunk_size is None:
        chunk_size = settings.chunk_size
    if chunk_overlap is None:
        chunk_overlap = settings.chunk_overlap
    
    # Initialize splitter with sensible separators
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        separators=[
            "\n\n\n",  # Multiple newlines (section breaks)
            "\n\n",    # Paragraph breaks
            "\n",      # Line breaks
            ". ",      # Sentences
            ", ",      # Clauses
            " ",       # Words
            ""         # Characters (last resort)
        ],
        is_separator_regex=False
    )
    
    try:
        chunks = text_splitter.split_text(text)
        logger.info(f"Split text into {len(chunks)} chunks (size={chunk_size}, overlap={chunk_overlap})")
        return chunks
    except Exception as e:
        logger.error(f"Text splitting failed: {e}")
        raise Exception(f"Failed to split text: {str(e)}")


def split_documents_with_metadata(
    text: str,
    doc_id: str,
    chunk_size: int = None,
    chunk_overlap: int = None
) -> List[dict]:
    """
    Split text and return chunks with metadata.
    
    Args:
        text: Input text to split
        doc_id: Document identifier
        chunk_size: Maximum characters per chunk
        chunk_overlap: Overlap between chunks
        
    Returns:
        List of dicts with 'text', 'doc_id', and 'chunk_index'
    """
    chunks = split_text(text, chunk_size, chunk_overlap)
    
    return [
        {
            "text": chunk,
            "doc_id": doc_id,
            "chunk_index": idx,
            "chunk_id": f"{doc_id}_chunk_{idx}"
        }
        for idx, chunk in enumerate(chunks)
    ]
