from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    normalize_role,
    verify_password,
)
from app.core.database import get_db
from app.models.user import User
from app.schemas.user import LoginRequest, RegisterRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login")
def login(credentials: LoginRequest, db: Session = Depends(get_db)):
    email = credentials.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()

    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="User account is disabled.")

    role = normalize_role(user.role)
    token = create_access_token({
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": role,
    })

    return {
        "success": True,
        "token": token,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": role,
        },
    }


@router.post("/register", status_code=201)
def register(user_data: RegisterRequest, db: Session = Depends(get_db)):
    email = user_data.email.strip().lower()
    if len(user_data.password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters.")

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    # Self-registration defaults to normal user unless explicitly needed; keep simple 2-role model
    role = normalize_role(user_data.role)
    new_user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        password_hash=hash_password(user_data.password),
        role=role,
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({
        "id": new_user.id,
        "full_name": new_user.full_name,
        "email": new_user.email,
        "role": role,
    })

    return {
        "success": True,
        "token": token,
        "user": {
            "id": new_user.id,
            "full_name": new_user.full_name,
            "email": new_user.email,
            "role": role,
        },
    }


@router.get("/me")
def me(current_user: dict = Depends(get_current_user)):
    return current_user
