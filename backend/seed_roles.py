from app.db.database import SessionLocal, engine
from app.db.sql_models import User, Base
from app.utils.security import get_password_hash
from app.db.models import UserRole

def seed_users():
    db = SessionLocal()
    
    # Define users to seed
    users_to_seed = [
        {"email": "admin1@example.com", "role": UserRole.HR_ADMIN},
        {"email": "admin2@example.com", "role": UserRole.HR_ADMIN},
        {"email": "employee1@example.com", "role": UserRole.EMPLOYEE},
        {"email": "employee2@example.com", "role": UserRole.EMPLOYEE},
    ]

    
    password = "password123"
    hashed_password = get_password_hash(password)
    
    for user_data in users_to_seed:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == user_data["email"]).first()
        if existing_user:
            print(f"User {user_data['email']} already exists. Updating role.")
            existing_user.role = user_data["role"].value
        else:
            print(f"Creating user {user_data['email']} with role {user_data['role']}.")
            new_user = User(
                email=user_data["email"],
                hashed_password=hashed_password,
                role=user_data["role"].value
            )
            db.add(new_user)

            
    db.commit()
    db.close()
    print("Seeding complete! Password for all users: password123")

if __name__ == "__main__":
    seed_users()
