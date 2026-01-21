from app.db.database import engine, Base
from app.db.sql_models import User, PolicyDocument, Escalation, FAQ, EmployeeQuery

def init_db():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

if __name__ == "__main__":
    init_db()
