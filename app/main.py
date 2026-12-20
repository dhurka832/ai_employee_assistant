import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from app.api.auth import router as auth_router
from app.api.chat import router as chat_router
from app.api.employee import router as employee_router
from app.core.auth import hash_password
from app.core.database import Base, SessionLocal, engine
from app.models.chat_history import ChatHistory
from app.models.employee import Employee
from app.models.user import User


def init_database():
    Base.metadata.create_all(bind=engine)

    # Ensure existing PostgreSQL chat_history table has the optional columns
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE chat_history ADD COLUMN IF NOT EXISTS user_email VARCHAR;"))
        conn.execute(text("ALTER TABLE chat_history ADD COLUMN IF NOT EXISTS user_role VARCHAR;"))
        conn.execute(text("ALTER TABLE chat_history ADD COLUMN IF NOT EXISTS tools_used TEXT;"))


def seed_initial_data():
    db = SessionLocal()
    try:
        # Seed Admin & Normal User demo accounts
        demo_users = [
            ("Admin User", "admin@company.com", "admin123", "admin"),
            ("Normal User", "user@company.com", "user123", "user"),
        ]
        for full_name, email, password, role in demo_users:
            if not db.query(User).filter(User.email == email).first():
                db.add(
                    User(
                        full_name=full_name,
                        email=email,
                        password_hash=hash_password(password),
                        role=role,
                        is_active=True,
                    )
                )

        # Seed sample employees if table is empty
        if db.query(Employee).count() == 0:
            sample_employees = [
                Employee(name="Sarah Connor", email="sarah.connor@company.com", department="Engineering", designation="Lead Architect", salary=125000.0, experience=8),
                Employee(name="Alex Mercer", email="alex.mercer@company.com", department="Engineering", designation="Senior Fullstack Engineer", salary=95000.0, experience=5),
                Employee(name="Elena Rostova", email="elena.rostova@company.com", department="Engineering", designation="Backend Systems Engineer", salary=105000.0, experience=6),
                Employee(name="David Chen", email="david.chen@company.com", department="Engineering", designation="DevOps Specialist", salary=98000.0, experience=4),
                Employee(name="Jane Doe", email="jane.doe@company.com", department="Human Resources", designation="HR Manager", salary=82000.0, experience=6),
                Employee(name="Carlos Mendez", email="carlos.mendez@company.com", department="Human Resources", designation="Talent Acquisition Lead", salary=76000.0, experience=5),
                Employee(name="Michael Scott", email="michael.scott@company.com", department="Sales", designation="Regional Manager", salary=88000.0, experience=10),
                Employee(name="Dwight Schrute", email="dwight.schrute@company.com", department="Sales", designation="Assistant to Regional Manager", salary=75000.0, experience=7),
                Employee(name="Jim Halpert", email="jim.halpert@company.com", department="Sales", designation="Senior Sales Executive", salary=80000.0, experience=6),
                Employee(name="Pam Beesly", email="pam.beesly@company.com", department="Administration", designation="Office Administrator", salary=55000.0, experience=4),
                Employee(name="Rachel Green", email="rachel.green@company.com", department="Marketing", designation="Marketing Director", salary=98000.0, experience=7),
                Employee(name="Sophia Turner", email="sophia.turner@company.com", department="Marketing", designation="Content Strategist", salary=68000.0, experience=3),
                Employee(name="Victor Vance", email="victor.vance@company.com", department="Finance", designation="Financial Controller", salary=110000.0, experience=9),
                Employee(name="Amara Okafor", email="amara.okafor@company.com", department="Product", designation="Lead Product Manager", salary=118000.0, experience=7),
            ]
            db.add_all(sample_employees)

        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


init_database()
seed_initial_data()

app = FastAPI(
    title="AI Powered Employee Database Assistant",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(employee_router)
app.include_router(chat_router)

# Optional: serve built React production files if present
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "dist")
if os.path.exists(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/")
def root():
    index_file = os.path.join(frontend_dist, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {
        "name": "AI Powered Employee Database Assistant",
        "status": "running",
        "docs": "/docs",
    }
