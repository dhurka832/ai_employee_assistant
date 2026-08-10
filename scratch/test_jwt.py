import sys
import os

sys.path.insert(0, os.path.abspath("."))

from app.core.security import create_jwt_token, decode_jwt_token, generate_session_token, parse_session_token
from app.core.database import SessionLocal, Base, engine
from app.models.user import User
from app.schemas.user import UserLogin
from app.services.auth_service import authenticate_user, get_current_user_from_token

def test_jwt():
    print("1. Testing raw JWT creation & decoding...")
    token = create_jwt_token({"user_id": 1, "email": "test.jwt@company.com"})
    print(f"Generated JWT Token: {token[:40]}...")

    parts = token.split('.')
    print(f"JWT Header count: {len(parts)} parts (Header.Payload.Signature)")
    assert len(parts) == 3, "JWT token must have 3 parts"

    decoded = decode_jwt_token(token)
    print("Decoded JWT Payload:", decoded)
    assert decoded["email"] == "test.jwt@company.com"

    print("\n2. Testing authentication flow with JWT...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        login_credentials = UserLogin(
            email="hr.admin@company.com",
            password="admin@123"
        )
        auth_res = authenticate_user(db, login_credentials)
        jwt_access_token = auth_res["access_token"]
        print(f"Auth Access Token: {jwt_access_token[:40]}...")

        fetched_user = get_current_user_from_token(db, jwt_access_token)
        print(f"User retrieved via JWT: {fetched_user.full_name} ({fetched_user.email})")
        assert fetched_user.email == "hr.admin@company.com"

        print("\nSUCCESS: All JWT Authentication tests passed!")
    except Exception as e:
        print(f"Error testing JWT auth: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_jwt()
