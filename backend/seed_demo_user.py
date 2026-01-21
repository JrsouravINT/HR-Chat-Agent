from app.db.database import SessionLocal, engine, Base
from app.db.sql_models import User
from app.utils.security import get_password_hash
from app.db.models import UserRole

def seed_demo_user():
    db = SessionLocal()
    try:
        # Check if demo user already exists
        email = "demo@example.com"
        password = "password123"
        
        user = db.query(User).filter(User.email == email).first()
        if user:
            print(f"User {email} already exists.")
            return
            
        print(f"Creating demo user: {email}")
        hashed_password = get_password_hash(password)
        
        new_user = User(
            email=email,
            hashed_password=hashed_password,
            role=UserRole.HR_ADMIN.value  # Give admin access for testing
        )
        
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        print("Demo user created successfully!")
        print(f"Login ID: {email}")
        print(f"Password: {password}")
        
    except Exception as e:
        db.rollback()
        print(f"Failed to seed demo user: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_demo_user()
