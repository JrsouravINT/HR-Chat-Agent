from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    """Application settings for local stack."""
    
    # App
    environment: str = Field("development", alias="ENVIRONMENT")
    frontend_url: str = Field("http://localhost:5173", alias="FRONTEND_URL")
    log_level: str = "INFO"
    
    # RAG
    escalation_threshold: float = 0.6
    top_k_chunks: int = 3
    chunk_size: int = 1000
    chunk_overlap: int = 100

    
    # LLM
    llm_model: str = "llama3"
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore" # Ignore extra env vars from old setup

settings = Settings()
