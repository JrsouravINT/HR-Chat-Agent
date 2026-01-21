from app.db.database import engine, Base
from app.db.sql_models import User, PolicyDocument, Escalation, FAQ, EmployeeQuery

def drop_tables():
    print("Dropping all tables...")
    Base.metadata.drop_all(bind=engine)
    print("All tables dropped successfully.")

if __name__ == "__main__":
    drop_tables()
