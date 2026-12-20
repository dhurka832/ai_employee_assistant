import hashlib
import hmac
import os
from datetime import datetime, timedelta, timezone
from typing import Dict, Optional

import jwt
from fastapi import Depends, Header, HTTPException
from app.core.config import AUTH_SECRET

JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = 24


def normalize_role(role: Optional[str]) -> str:
    """Map role strings to either 'admin' or 'user'."""
    if role and role.strip().lower() in {"admin", "hr administrator", "administrator"}:
        return "admin"
    return "user"


def hash_password(password: str) -> str:
    salt = os.urandom(16).hex()
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    if not stored_hash or "$" not in stored_hash:
        return False
    salt, expected_digest = stored_hash.split("$", 1)
    actual_digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return hmac.compare_digest(actual_digest, expected_digest)


def create_access_token(payload: Dict, expires_hours: int = JWT_EXPIRE_HOURS) -> str:
    now = datetime.now(timezone.utc)
    claims = {
        "sub": str(payload.get("id", "")),
        "id": payload.get("id"),
        "full_name": payload.get("full_name"),
        "email": payload.get("email"),
        "role": normalize_role(payload.get("role")),
        "iat": now,
        "exp": now + timedelta(hours=expires_hours),
    }
    return jwt.encode(claims, AUTH_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> Dict:
    try:
        data = jwt.decode(token, AUTH_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Session expired, please log in again")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid authentication token")

    data["role"] = normalize_role(data.get("role"))
    return data


def get_current_user(authorization: Optional[str] = Header(None)) -> Dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    token = authorization.split(" ", 1)[1].strip()
    return decode_access_token(token)


def require_admin(current_user: Dict = Depends(get_current_user)) -> Dict:
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin role required. Normal users can only view and filter employees.",
        )
    return current_user
