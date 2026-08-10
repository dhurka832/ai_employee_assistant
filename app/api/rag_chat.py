from fastapi import APIRouter

from app.services.rag_chat_service import rag_chat

router = APIRouter(
    prefix="/rag",
    tags=["RAG Chat"]
)


@router.post("/")
def chat(question: str):

    return rag_chat(question)