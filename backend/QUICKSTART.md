# QUICK START GUIDE

## ✅ Step 1: Dependencies Installed
All Python packages have been installed successfully!

## 📝 Step 2: Configure Environment Variables

Create a `.env` file in the `backend` directory with your credentials:

```bash
# Copy the template
cp .env.example .env
```

Then edit `.env` and fill in these values:

### Required Configuration:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-supabase-anon-key-here
SUPABASE_SERVICE_KEY=your-supabase-service-key-here

# Pinecone Configuration  
PINECONE_API_KEY=your-pinecone-api-key-here
PINECONE_INDEX_NAME=hr-policy-docs

# OpenRouter Configuration
OPENROUTER_API_KEY=your-openrouter-api-key-here

# Application Configuration (optional - has defaults)
ENVIRONMENT=development
LOG_LEVEL=INFO
FRONTEND_URL=http://localhost:3000
ESCALATION_THRESHOLD=0.65
```

### Where to Get API Keys:

1. **Supabase**:
   - Go to https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api
   - Copy `Project URL` → `SUPABASE_URL`
   - Copy `anon/public` key → `SUPABASE_KEY`
   - Copy `service_role` key → `SUPABASE_SERVICE_KEY`

2. **Pinecone**:
   - Go to https://app.pinecone.io/
   - Go to API Keys section
   - Copy your API key → `PINECONE_API_KEY`
   - Choose an index name (e.g., "hr-policy-docs")

3. **OpenRouter**:
   - Go to https://openrouter.ai/keys
   - Create an API key → `OPENROUTER_API_KEY`

## 🗄️ Step 3: Set Up Supabase Database

1. Open your Supabase project
2. Go to SQL Editor
3. Run the SQL schema from `supabase_schema.sql`

```bash
# The SQL file creates:
# - policy_documents table
# - employee_queries table  
# - escalations table
# - Indexes for performance
# - Row Level Security policies
```

## 🚀 Step 4: Start the Backend Server

```bash
# Navigate to backend directory
cd backend

# Start the development server
uvicorn app.main:app --reload --port 8000
```

The server will start at:
- **API**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## 🧪 Step 5: Test the Backend

### Option 1: Use Swagger UI
1. Open http://localhost:8000/docs
2. Try the `/health` endpoint
3. Sign up a test user via `/auth/signup`
4. Upload a document via `/documents/upload`

### Option 2: Use curl

```bash
# Health check
curl http://localhost:8000/health

# Sign up
curl -X POST http://localhost:8000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","confirm_password":"password123"}'
```

## 🔗 Step 6: Connect Frontend

Your frontend is already running at http://localhost:3000.

Update your frontend to call the backend API:
- API Base URL: `http://localhost:8000`
- Add auth token to requests

## 📊 Current Status

✅ Python dependencies installed
⏳ `.env` file needs configuration
⏳ Supabase database schema needs to be created
⏳ Server not started yet

## 🆘 Troubleshooting

### Port already in use
```bash
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Pinecone index not found
The system will auto-create the index on first run.

### Import errors
Make sure you're in the backend directory:
```bash
cd backend
python -m app.main
```

## 📝 Next Steps After Setup

Once the backend is running:
1. Upload your policy documents (PDF/DOCX)
2. Test the Q&A functionality
3. Check the admin analytics dashboard
4. Integrate with your React frontend

---

**Need Help?** Check the full README.md for detailed documentation.
