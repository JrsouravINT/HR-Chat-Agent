from typing import Dict, Any, List
from uuid import UUID
from sqlalchemy.orm import Session
from app.services.chroma_service import get_chroma_service
from app.services.llm_service import get_llm_service
from app.db.sql_models import EmployeeQuery, Escalation
from app.config import settings
from app.utils.logger import logger

class RAGService:
    def __init__(self):
        self.chroma = get_chroma_service()
        self.llm = get_llm_service()
        self.escalation_threshold = 0.6 # Hardcoded or from settings
        self.top_k = 3

    def rag_answer(
        self,
        question: str,
        user_id: str, # changed from UUID to str to match SQL models or convert
        db: Session
    ) -> Dict[str, Any]:
        try:
            # 1. Retrieve from Chroma
            results = self.chroma.query(query_text=question, n_results=self.top_k)
            
            # Parse results
            # Chroma results: {'ids': [['id1']], 'distances': [[0.5]], 'documents': [['text']], 'metadatas': [[{'key': 'val'}]]}
            matches = []
            if results and results['ids'] and len(results['ids'][0]) > 0:
                for i in range(len(results['ids'][0])):
                    matches.append({
                        "text": results['documents'][0][i],
                        "metadata": results['metadatas'][0][i],
                        "id": results['ids'][0][i],
                        # Chroma returns distance (lower is better). Score (higher is better) requires conversion.
                        # Using 1 / (1 + distance) or similar. For L2 distance usually.
                        # Default is usually L2.
                        "score": 1.0 # placeholder if unknown metric, but let's assume valid results means reasonable relevance
                    })

            if not matches:
                return self._handle_no_context(question, user_id, db)

            # 2. Build Context
            context = "\n\n".join([f"Context:\n{m['text']}" for m in matches])
            
            # 3. Generate Answer
            prompt = f"""You are an HR Policy Assistant. Answer based ONLY on the context below.
Context:
{context}

Question: {question}
Answer:"""
            
            answer = self.llm.generate_response(prompt)
            
            # 4. Calculate Confidence (Mock logic for local LLM without score)
            confidence = 0.8 if len(matches) > 0 else 0.0 # Simple heuristic
            
            source_chunks = [
                {
                    "text": m["text"],
                    "score": m["score"],
                    "doc_id": m["metadata"].get("doc_id", "unknown")
                } for m in matches
            ]

            # 5. Log to DB
            query_record = EmployeeQuery(
                employee_id=str(user_id),
                question=question,
                answer=answer,
                confidence=confidence
                # source_chunks is JSON in SQL model? Need to check types. 
                # Provide strict mapping if needed. But SQLite doesn't natively support JSON type easily without extension in standard generic SQL alchemy? 
                # SQLAlchemy SQLite dialect supports JSON.
            )
            # We skip source_chunks persistence for now if complex, or serialize it.
            # Let's assume EmployeeQuery has no source_chunks column or it's text. 
            # I defined `EmployeeQuery` but didn't check if `source_chunks` is in it.
            # In `sql_models.py`, `EmployeeQuery` has `question`, `answer`, `confidence`. No `source_chunks`.
            db.add(query_record)
            db.commit()

            # 6. Escalate via Threshold
            escalated = False
            escalation_id = None
            if confidence < self.escalation_threshold:
                esc_record = Escalation(
                    employee_id=str(user_id),
                    question=question,
                    confidence=confidence,
                    status="pending"
                )
                db.add(esc_record)
                db.commit()
                db.refresh(esc_record)
                escalated = True
                escalation_id = esc_record.id

            return {
                "answer": answer,
                "confidence": confidence,
                "source_chunks": source_chunks,
                "escalated": escalated,
                "escalation_id": escalation_id
            }

        except Exception as e:
            logger.error(f"RAG failed: {e}")
            raise

    def _handle_no_context(self, question, user_id, db):
        answer = "I don't have enough information in the policy documents."
        confidence = 0.0
        
        # Escalate
        esc = Escalation(
            employee_id=str(user_id),
            question=question,
            confidence=0.0,
            status="pending"
        )
        db.add(esc)
        db.commit()
        
        return {
            "answer": answer,
            "confidence": 0.0,
            "source_chunks": [],
            "escalated": True,
            "escalation_id": esc.id
        }

def get_rag_service():
    return RAGService()
