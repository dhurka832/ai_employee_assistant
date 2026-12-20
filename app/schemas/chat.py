from typing import List, Optional
from pydantic import BaseModel


class ChatRequest(BaseModel):
    question: str
    session_id: Optional[str] = "default"


class ChatResponse(BaseModel):
    answer: str
    tools_used: List[str] = []
    data_modified: bool = False
    role: str
