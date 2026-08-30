from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.core.database import get_db
from app.services.chat_service import process_sql_chat

router = APIRouter(
    prefix="/chat",
    tags=["SQL Employee Assistant"]
)

class ChatRequest(BaseModel):
    question: str

@router.post("/")
def chat(
    request: Optional[ChatRequest] = None,
    question: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query_str = question or (request.question if request else "")
    if not query_str:
        return {"error": "Question parameter is required."}
        
    return process_sql_chat(db, query_str)