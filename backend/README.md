# HR Policy Chatbot Backend

Production-grade FastAPI backend for an HR policy question-answering system using RAG (Retrieval-Augmented Generation).

## Architecture

- **Framework**: FastAPI + Uvicorn
- **Vector Database**: Pinecone (document chunks + semantic search)
- **Relational Database**: Supabase (users, queries, escalations)
- **LLM Provider**: OpenRouter (Claude 3.5 Sonnet, Voyage embeddings)
- **Authentication**: Supabase Auth (JWT tokens)

## Setup Instructions

### 1. Prerequisites

- Python 3.10+
- Supabase account with project created
- Pinecone account with API key
- OpenRouter API key

### 2. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_KEY` - Supabase anon/public key
- `PINECONE_API_KEY` - Pinecone API key
- `PINECONE_INDEX_NAME` - Name for your Pinecone index (e.g., "hr-policy-docs")
- `OPENROUTER_API_KEY` - OpenRouter API key

### 4. Set Up Supabase Database

Run the following SQL in your Supabase SQL editor to create the required tables:

```sql
-- Policy documents table
CREATE TABLE policy_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_name TEXT NOT NULL,
    uploaded_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Employee queries table
CREATE TABLE employee_queries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    confidence FLOAT NOT NULL,
    source_chunks JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Escalations table
CREATE TABLE escalations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL,
    question TEXT NOT NULL,
    confidence FLOAT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    hr_reply TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_queries_employee ON employee_queries(employee_id);
CREATE INDEX idx_queries_created ON employee_queries(created_at);
CREATE INDEX idx_escalations_status ON escalations(status);
CREATE INDEX idx_escalations_created ON escalations(created_at);
```

### 5. Run the Server

```bash
# Development mode with auto-reload
uvicorn app.main:app --reload --port 8000

# Production mode
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

The API will be available at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

## API Endpoints

### Authentication (`/auth`)
- `POST /auth/signup` - Register new user
- `POST /auth/login` - User login
- `POST /auth/logout` - Logout user
- `GET /auth/me` - Get current user profile

### Chat (`/chat`)
- `POST /chat/ask` - Ask a question (RAG pipeline)

### Documents (`/documents`)
- `POST /documents/upload` - Upload policy document (PDF/DOCX)
- `GET /documents/` - List all documents
- `DELETE /documents/{doc_id}` - Delete document

### Admin (`/admin`)
- `GET /admin/escalations` - List escalations
- `POST /admin/escalations/{id}/reply` - Reply to escalation
- `GET /admin/escalations/{id}` - Get escalation details
- `GET /admin/analytics/summary` - Analytics dashboard

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration management
│   ├── deps.py              # Dependency injection
│   ├── routers/             # API route handlers
│   │   ├── auth.py
│   │   ├── chat.py
│   │   ├── documents.py
│   │   └── admin.py
│   ├── services/            # Business logic
│   │   ├── llm_service.py
│   │   ├── embed_service.py
│   │   ├── pinecone_service.py
│   │   ├── rag_service.py
│   │   └── faq_service.py
│   ├── utils/               # Utilities
│   │   ├── text_splitter.py
│   │   ├── pdf_reader.py
│   │   └── logger.py
│   └── db/                  # Database
│       ├── supabase_client.py
│       └── models.py
├── requirements.txt
└── .env.example
```

## Features

### RAG Pipeline
1. **Query Processing**: Embed user question using Voyage-large-2
2. **Retrieval**: Find top-k similar chunks from Pinecone
3. **Generation**: Use Claude 3.5 Sonnet with context
4. **Confidence Scoring**: Calculate answer confidence
5. **Auto-escalation**: Low confidence queries → HR review

### Document Upload
1. Extract text from PDF/DOCX
2. Split into semantic chunks
3. Generate embeddings
4. Store in Pinecone + Supabase

### Analytics
- Total queries count
- Average confidence score
- Escalation rate
- Top FAQs
- Query trends over time

## Development

### Adding New Models

Edit `app/config.py` to change OpenRouter models:

```python
qa_model: str = "anthropic/claude-3.5-sonnet"
embedding_model: str = "voyageai/voyage-large-2"
```

### Adjusting Confidence Threshold

Modify in `.env`:

```
ESCALATION_THRESHOLD=0.65
```

### Logging

Logs are written to `logs/app.log` with rotation (10MB max, 5 backups).

## Troubleshooting

### Pinecone Index Not Found
The system will auto-create the index on first run. Ensure your API key has create permissions.

### Embedding Dimension Mismatch
Check that your Pinecone index dimension matches your embedding model (Voyage-large-2 = 1536).

### Supabase Auth Issues
Verify your Supabase URL and keys are correct. Check that email confirmation is disabled for development.

## Production Deployment

1. Set `ENVIRONMENT=production` in `.env`
2. Use a proper WSGI server (Uvicorn with Gunicorn)
3. Enable rate limiting
4. Set up proper CORS origins
5. Use HTTPS
6. Implement proper admin role checking
7. Add API key rotation
8. Set up monitoring and alerting

## License

Proprietary - Internal Use Only
