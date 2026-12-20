from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.auth import get_current_user
from app.core.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.agent_service import run_employee_agent

router = APIRouter(prefix="/chat", tags=["AI Employee Agent"])


@router.post("/", response_model=ChatResponse)
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is required.")

    return run_employee_agent(
        db=db,
        question=question,
        user=current_user,
        session_id=request.session_id or "default",
    )
