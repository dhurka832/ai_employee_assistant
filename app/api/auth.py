from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional

router = APIRouter(
    prefix="/auth",
    tags=["Simple Authentication"]
)

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str
    role: Optional[str] = "Employee Specialist"

@router.post("/login")
def login(credentials: LoginRequest):
    email = credentials.email.strip().lower()
    password = credentials.password

    if (email in ["hr.admin@company.com", "hr.admin@gmail.com"]) and (password in ["hr.admin@123", "admin@123"]):
        return {
            "success": True,
            "token": "simple_session_admin_token",
            "user": {
                "full_name": "HR Administrator",
                "email": email,
                "role": "HR Administrator"
            }
        }
    elif email and len(password) >= 4:
        name_part = email.split('@')[0].replace('.', ' ').title()
        return {
            "success": True,
            "token": f"simple_session_{email}_token",
            "user": {
                "full_name": name_part or "Employee Specialist",
                "email": email,
                "role": "Employee Specialist"
            }
        }
    else:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

@router.post("/register")
def register(user_data: RegisterRequest):
    email = user_data.email.strip().lower()
    if not email or len(user_data.password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters.")

    return {
        "success": True,
        "message": "Account created successfully.",
        "user": {
            "full_name": user_data.full_name,
            "email": email,
            "role": user_data.role or "Employee Specialist"
        }
    }

@router.get("/me")
def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = authorization.split(" ")[1]
    if not token or token == "null":
        raise HTTPException(status_code=401, detail="Invalid session token")

    return {
        "full_name": "HR Administrator" if "admin" in token else "Employee Specialist",
        "email": "hr.admin@gmail.com" if "admin" in token else "user@company.com",
        "role": "HR Administrator" if "admin" in token else "Employee Specialist"
    }
