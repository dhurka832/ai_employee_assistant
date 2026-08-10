import hashlib
import hmac
import os
import secrets
import json
import base64
import time
import logging
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

# Security Configuration
SALT_SIZE = 16
ITERATIONS = 100000
JWT_SECRET = os.getenv("JWT_SECRET_KEY", "ai_employee_assistant_jwt_secret_key_2026_xyz")
JWT_ALGORITHM = "HS256"
DEFAULT_EXPIRATION_SECONDS = 86400  # 24 Hours

def hash_password(password: str) -> str:
    """Hash password using PBKDF2 HMAC SHA256 with random salt."""
    salt = os.urandom(SALT_SIZE)
    key = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, ITERATIONS)
    return base64.b64encode(salt + key).decode('ascii')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify plain text password against stored hash."""
    try:
        decoded = base64.b64decode(hashed_password.encode('ascii'))
        salt = decoded[:SALT_SIZE]
        stored_key = decoded[SALT_SIZE:]
        new_key = hashlib.pbkdf2_hmac('sha256', plain_password.encode('utf-8'), salt, ITERATIONS)
        return secrets.compare_digest(stored_key, new_key)
    except Exception:
        return False

def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode('utf-8').rstrip('=')

def _b64url_decode(data: str) -> bytes:
    padding = '=' * (4 - (len(data) % 4))
    return base64.urlsafe_b64decode(data + padding)

def create_jwt_token(payload: dict, expires_in_seconds: int = DEFAULT_EXPIRATION_SECONDS) -> str:
    """Generate signed HS256 JWT access token."""
    header = {"alg": JWT_ALGORITHM, "typ": "JWT"}
    now = int(time.time())
    
    token_payload = payload.copy()
    token_payload["iat"] = now
    token_payload["exp"] = now + expires_in_seconds
    
    header_bytes = json.dumps(header, separators=(',', ':')).encode('utf-8')
    payload_bytes = json.dumps(token_payload, separators=(',', ':')).encode('utf-8')
    
    encoded_header = _b64url_encode(header_bytes)
    encoded_payload = _b64url_encode(payload_bytes)
    
    signing_input = f"{encoded_header}.{encoded_payload}".encode('utf-8')
    signature = hmac.new(JWT_SECRET.encode('utf-8'), signing_input, hashlib.sha256).digest()
    encoded_signature = _b64url_encode(signature)
    
    return f"{encoded_header}.{encoded_payload}.{encoded_signature}"

def decode_jwt_token(token: str) -> Optional[Dict[str, Any]]:
    """Decode and verify signed HS256 JWT token."""
    try:
        clean_token = token.strip()
        if clean_token.lower().startswith("bearer "):
            clean_token = clean_token[7:].strip()
            
        parts = clean_token.split('.')
        if len(parts) != 3:
            return None
            
        encoded_header, encoded_payload, encoded_signature = parts
        
        signing_input = f"{encoded_header}.{encoded_payload}".encode('utf-8')
        expected_signature = hmac.new(JWT_SECRET.encode('utf-8'), signing_input, hashlib.sha256).digest()
        provided_signature = _b64url_decode(encoded_signature)
        
        if not secrets.compare_digest(expected_signature, provided_signature):
            logger.warning("JWT signature verification failed.")
            return None
            
        payload_bytes = _b64url_decode(encoded_payload)
        payload = json.loads(payload_bytes.decode('utf-8'))
        
        # Check expiration
        if "exp" in payload and payload["exp"] < int(time.time()):
            logger.warning("JWT token expired.")
            return None
            
        return payload
    except Exception as e:
        logger.error(f"JWT decode error: {e}")
        return None

def generate_session_token(user_id: int, email: str) -> str:
    """Generate signed JWT token for user session."""
    return create_jwt_token({
        "user_id": user_id,
        "sub": str(user_id),
        "email": email
    })

def parse_session_token(token: str) -> Optional[Dict[str, Any]]:
    """Parse and validate session token (supports JWT and legacy tokens)."""
    jwt_payload = decode_jwt_token(token)
    if jwt_payload:
        return jwt_payload
        
    # Legacy token fallback
    try:
        t = token.replace("bearer_", "").replace("Bearer ", "").strip()
        decoded = base64.b64decode(t.encode('ascii')).decode('utf-8')
        return json.loads(decoded)
    except Exception:
        return None
