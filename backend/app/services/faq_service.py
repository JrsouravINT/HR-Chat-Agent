from typing import List, Dict, Any
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.sql_models import EmployeeQuery, Escalation, FAQ
from app.utils.logger import logger

class FAQService:
    def get_top_faqs(self, db: Session, limit: int = 10) -> List[Dict[str, Any]]:
        try:
            # We don't have embeddings for grouping yet, so we just group by exact question or use existing FAQs for stats?
            # Original code queried 'employee_queries'.
            # SQLite group by question text.
            ninety_days_ago = datetime.now() - timedelta(days=90)
            
            # This is a bit heavy for large DBs but fine for local
            results = db.query(
                EmployeeQuery.question,
                func.count(EmployeeQuery.id).label('count'),
                func.avg(EmployeeQuery.confidence).label('avg_conf')
            ).filter(
                EmployeeQuery.created_at >= ninety_days_ago
            ).group_by(EmployeeQuery.question).order_by(func.count(EmployeeQuery.id).desc()).limit(limit).all()
            
            return [
                {
                    "question": r.question,
                    "count": r.count,
                    "avg_confidence": r.avg_conf
                } for r in results
            ]
        except Exception as e:
            logger.error(f"Failed to get top FAQs: {e}")
            return []

    def get_analytics_summary(self, db: Session) -> Dict[str, Any]:
        try:
            total_queries = db.query(EmployeeQuery).count()
            
            thirty_days_ago = datetime.now() - timedelta(days=30)
            
            avg_conf_res = db.query(func.avg(EmployeeQuery.confidence)).filter(EmployeeQuery.created_at >= thirty_days_ago).scalar()
            avg_confidence = float(avg_conf_res) if avg_conf_res else 0.0
            
            total_recent = db.query(EmployeeQuery).filter(EmployeeQuery.created_at >= thirty_days_ago).count()
            escalations_recent = db.query(Escalation).filter(Escalation.created_at >= thirty_days_ago).count()
            escalation_rate = (escalations_recent / total_recent * 100) if total_recent > 0 else 0.0
            
            top_faqs = self.get_top_faqs(db)
            
            # Daily queries
            daily_res = db.query(
                func.date(EmployeeQuery.created_at).label('date'),
                func.count(EmployeeQuery.id)
            ).filter(EmployeeQuery.created_at >= thirty_days_ago).group_by(func.date(EmployeeQuery.created_at)).all()
            
            queries_per_day = [{"date": str(r[0]), "count": r[1]} for r in daily_res]
            
            return {
                "total_queries": total_queries,
                "avg_confidence": avg_confidence,
                "escalation_rate": round(escalation_rate, 2),
                "top_faqs": top_faqs,
                "queries_per_day": queries_per_day
            }
        except Exception as e:
            logger.error(f"Analytics failed: {e}")
            # Return empty structure
            raise

_faq_service = None

def get_faq_service() -> FAQService:
    global _faq_service
    if _faq_service is None:
        _faq_service = FAQService()
    return _faq_service
