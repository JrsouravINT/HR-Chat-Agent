from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from app.config import settings
from app.routers import auth, chat, documents, admin, users, escalations, faqs
from app.db.models import HealthResponse
from app.utils.logger import logger
from app.services.chroma_service import get_chroma_service
from app.services.llm_service import get_llm_service
from app.db.database import SessionLocal

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting HR Policy Chatbot API (Local Stack)...")
    
    try:
        # Check Chroma
        get_chroma_service()
        logger.info("ChromaDB initialized")
    except Exception as e:
        logger.error(f"ChromaDB init failed: {e}")

    try:
        # Check LLM (Ollama)
        get_llm_service()
        logger.info("LLM Service initialized")
    except Exception as e:
        logger.error(f"LLM init failed: {e}")

    yield
    
    logger.info("Shutting down...")

app = FastAPI(
    title="HR Policy Chatbot API (Local)",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for local dev convenience
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Internal Server Error"}
    )

from sqlalchemy import text

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    db_ok = False
    chroma_ok = False
    llm_ok = False

    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        db_ok = True
        db.close()
    except Exception as e:
        logger.error(f"DB Check failed: {e}")
        pass

    try:
        svc = get_chroma_service()
        if svc.collection:
            chroma_ok = True
    except:
        pass
    
    try:
        # Simple check if imported
        get_llm_service()
        llm_ok = True
    except:
        pass

    return HealthResponse(
        status="healthy" if (db_ok and chroma_ok) else "degraded",
        environment=settings.environment,
        db_connected=db_ok,
        vector_db_connected=chroma_ok,
        llm_connected=llm_ok
    )

@app.get("/", tags=["Root"])
async def root():
    return {"message": "HR Policy Chatbot API (Local version)"}

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(documents.router)
app.include_router(admin.router)
app.include_router(users.router)
app.include_router(escalations.router)
app.include_router(faqs.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
