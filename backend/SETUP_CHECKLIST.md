# Backend Setup Checklist

## Pre-requisites
- [ ] Python 3.10+ installed
- [ ] Supabase account created
- [ ] Pinecone account created
- [ ] OpenRouter account created

## Setup Steps
- [x] ✅ Install Python dependencies (`pip install -r requirements.txt`)
- [ ] Create `.env` file with API keys
- [ ] Run Supabase SQL schema (`supabase_schema.sql`)
- [ ] Verify Pinecone API key works
- [ ] Verify OpenRouter API key works
- [ ] Start backend server (`uvicorn app.main:app --reload --port 8000`)
- [ ] Test health endpoint (http://localhost:8000/health)
- [ ] Test authentication (signup/login)
- [ ] Upload a test policy document
- [ ] Ask a test question
- [ ] Verify escalation workflow
- [ ] Check admin analytics

## Configuration Checklist
- [ ] SUPABASE_URL configured
- [ ] SUPABASE_KEY configured
- [ ] SUPABASE_SERVICE_KEY configured
- [ ] PINECONE_API_KEY configured
- [ ] PINECONE_INDEX_NAME configured
- [ ] OPENROUTER_API_KEY configured
- [ ] Frontend CORS configured (if different port)

## Verification
- [ ] Backend server starts without errors
- [ ] Can access Swagger UI at /docs
- [ ] Health check returns all services connected
- [ ] Can create user account
- [ ] Can upload document
- [ ] Can query chatbot
- [ ] Escalations are created for low confidence
- [ ] Admin can view escalations
- [ ] Analytics dashboard loads

## Integration with Frontend
- [ ] Frontend can call backend API
- [ ] Authentication tokens work
- [ ] File uploads work from frontend
- [ ] Chat interface works end-to-end

---

**Status**: Dependencies installed ✅  
**Next**: Configure `.env` file with your API keys
