import os
import logging
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware

from app.api.employee import router as employee_router
from app.api.chat import router as chat_router
from app.api.rag_chat import router as rag_router
from app.api.auth import router as auth_router
from app.core.database import Base, engine, SessionLocal
from app.models.employee import Employee
from app.models.chat_history import ChatHistory
from app.models.user import User
from app.core.security import hash_password

logger = logging.getLogger(__name__)

# Ensure tables exist
Base.metadata.create_all(bind=engine)

# Seed initial employee records and demo HR user if database is empty
def seed_initial_data():
    db = SessionLocal()
    try:
        if db.query(Employee).count() == 0:
            sample_employees = [
                Employee(name="Sarah Connor", email="sarah.connor@company.com", department="Engineering", designation="Lead Architect", salary=125000.0, experience=8),
                Employee(name="Alex Mercer", email="alex.mercer@company.com", department="Engineering", designation="Senior Fullstack Engineer", salary=95000.0, experience=5),
                Employee(name="Jane Doe", email="jane.doe@company.com", department="Human Resources", designation="HR Manager", salary=82000.0, experience=6),
                Employee(name="Michael Scott", email="michael.scott@company.com", department="Sales", designation="Regional Manager", salary=88000.0, experience=10),
                Employee(name="Pam Beesly", email="pam.beesly@company.com", department="Administration", designation="Office Administrator", salary=55000.0, experience=4),
                Employee(name="Dwight Schrute", email="dwight.schrute@company.com", department="Sales", designation="Assistant to Regional Manager", salary=75000.0, experience=7),
                Employee(name="Jim Halpert", email="jim.halpert@company.com", department="Sales", designation="Senior Sales Executive", salary=80000.0, experience=6),
                Employee(name="Rachel Green", email="rachel.green@company.com", department="Marketing", designation="Marketing Director", salary=98000.0, experience=7)
            ]
            db.add_all(sample_employees)
            db.commit()
            logger.info("Successfully seeded sample employee records.")
            
        demo_user = db.query(User).filter(User.email == "hr.admin@company.com").first()
        if not demo_user:
            demo_user = User(
                full_name="Devil",
                email="hr.admin@company.com",
                password_hash=hash_password("admin@123"),
                role="HR Administrator"
            )
            db.add(demo_user)
            db.commit()
            logger.info("Successfully seeded demo HR admin user.")
        else:
            demo_user.password_hash = hash_password("admin@123")
            db.commit()
            logger.info("Successfully updated demo HR admin user password.")
    except Exception as e:
        logger.error(f"Error seeding initial data: {e}")
        db.rollback()
    finally:
        db.close()

seed_initial_data()

app = FastAPI(
    title="HR AI Assistant",
    description="HR Intelligence Assistant combining DB queries with Document RAG",
    version="2.0.0"
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router)
app.include_router(employee_router)
app.include_router(chat_router)
app.include_router(rag_router)

# Mount Static Files
static_dir = os.path.join(os.path.dirname(__file__), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)

app.mount("/static", StaticFiles(directory=static_dir), name="static")

@app.get("/")
def serve_index():
    """Serve single-page Bootstrap dashboard."""
    index_file = os.path.join(static_dir, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {"message": "HR AI Assistant Backend Running"}