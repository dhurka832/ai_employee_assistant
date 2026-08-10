from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import *
import logging

logger = logging.getLogger(__name__)

DATABASE_URL = (
    f"postgresql://{DB_USER}:{DB_PASSWORD}"
    f"@{DB_HOST}:{DB_PORT}/{DB_NAME}"
) if DB_USER and DB_PASSWORD and DB_NAME else "sqlite:///./employee_assistant.db"

try:
    engine = create_engine(DATABASE_URL)
    # Test connection
    with engine.connect() as conn:
        pass
except Exception as e:
    logger.warning(f"Could not connect to PostgreSQL: {e}. Falling back to SQLite.")
    DATABASE_URL = "sqlite:///./employee_assistant.db"
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

def get_db():
    """Reusable FastAPI database session dependency."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()