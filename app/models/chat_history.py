from datetime import datetime
from sqlalchemy import Column, DateTime, Integer, String, Text
from app.core.database import Base


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True)
    user_email = Column(String, nullable=True)
    user_role = Column(String, nullable=True)
    question = Column(Text)
    answer = Column(Text)
    tools_used = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
