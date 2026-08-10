import sys
import os

sys.path.insert(0, os.path.abspath("."))

from app.core.database import SessionLocal, Base, engine
from app.models.user import User
from app.core.security import hash_password
from app.schemas.user import UserLogin
from app.services.auth_service import authenticate_user

def test_demo_auth():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        demo_user = db.query(User).filter(User.email == "hr.admin@company.com").first()
        if not demo_user:
            demo_user = User(
                full_name="HR Admin",
                email="hr.admin@company.com",
                password_hash=hash_password("admin@123"),
                role="HR Administrator"
            )
            db.add(demo_user)
            db.commit()
        else:
            demo_user.password_hash = hash_password("admin@123")
            db.commit()

        print("Testing demo login with hr.admin@company.com / admin@123...")
        login_credentials = UserLogin(
            email="hr.admin@company.com",
            password="admin@123"
        )
        auth_res = authenticate_user(db, login_credentials)
        print("Auth Success! Token:", auth_res["access_token"][:30], "...")
        print("User:", auth_res["user"].full_name, "(", auth_res["user"].email, ")")
        print("\nSUCCESS: Demo credentials verified!")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_demo_auth()
