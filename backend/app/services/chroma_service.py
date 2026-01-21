import chromadb
from typing import List, Dict, Any
from app.utils.logger import logger

class ChromaService:
    """Service for interacting with ChromaDB local vector store."""
    
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ChromaService, cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance
    
    def _initialize(self):
        """Initialize ChromaDB client."""
        try:
            logger.info("Initializing ChromaDB client...")
            self.client = chromadb.PersistentClient(path="./data/chroma_db")
            self.collection = self.client.get_or_create_collection(name="hr_policies")
            logger.info("ChromaDB initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize ChromaDB: {e}")
            raise

    def add_texts(self, texts: List[str], metadatas: List[Dict[str, Any]], ids: List[str]):
        """
        Add texts to the collection. Embeddings are generated automatically by Chroma.
        """
        try:
            self.collection.add(
                documents=texts,
                metadatas=metadatas,
                ids=ids
            )
            logger.info(f"Added {len(texts)} documents to ChromaDB")
        except Exception as e:
            logger.error(f"Failed to add documents to ChromaDB: {e}")
            raise

    def query(self, query_text: str, n_results: int = 5):
        """
        Query the collection.
        """
        try:
            results = self.collection.query(
                query_texts=[query_text],
                n_results=n_results
            )
            return results
        except Exception as e:
            logger.error(f"Failed to query ChromaDB: {e}")
            raise

    def delete_by_document(self, doc_id: str):
        """
        Delete all chunks associated with a document ID.
        """
        try:
            self.collection.delete(
                where={"doc_id": doc_id}
            )
            logger.info(f"Deleted document {doc_id} from ChromaDB")
        except Exception as e:
            logger.error(f"Failed to delete document from ChromaDB: {e}")
            raise

def get_chroma_service() -> ChromaService:
    return ChromaService()
