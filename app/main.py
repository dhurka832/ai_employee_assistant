import os
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from app.api.employee import router as employee_router
from app.api.chat import router as chat_router
from app.api.auth import router as auth_router
from app.core.database import Base, engine, SessionLocal
from app.models.employee import Employee
from app.models.chat_history import ChatHistory

Base.metadata.create_all(bind=engine)

def seed_initial_data():
    db = SessionLocal()
    try:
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
                Employee(name="Amara Okafor", email="amara.okafor@company.com", department="Product", designation="Lead Product Manager", salary=118000.0, experience=7)
            ]
            db.add_all(sample_employees)
            db.commit()
    except Exception:
        db.rollback()
    finally:
        db.close()

seed_initial_data()

app = FastAPI(
    title="Employee AI Assistant",
    version="2.0.0"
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

static_dir = os.path.join(os.path.dirname(__file__), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)

app.mount("/static", StaticFiles(directory=static_dir), name="static")

@app.get("/")
def serve_index():
    index_file = os.path.join(static_dir, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {"message": "Employee AI Assistant Backend Running"}