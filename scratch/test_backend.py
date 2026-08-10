import sys
import os

# Ensure current directory is in PYTHONPATH
sys.path.insert(0, os.path.abspath("."))

from app.core.database import SessionLocal, Base, engine
from app.models.employee import Employee
from app.services.employee_service import get_employee_stats, search_employees_advanced
from app.services.hybrid_service import hybrid_chat

def test_all():
    print("1. Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("2. Checking employee stats...")
        stats = get_employee_stats(db)
        print("Stats output:", stats)

        print("\n3. Testing advanced search...")
        search_res = search_employees_advanced(db, query="Sales")
        print(f"Search 'Sales' returned {search_res['total']} employees:")
        for emp in search_res["employees"]:
            print(f" - {emp.name} ({emp.department}, ${emp.salary})")

        print("\n4. Testing hybrid query classification & execution...")
        hybrid_res = hybrid_chat(db, "List all employees in Engineering")
        print("Hybrid Chat Type:", hybrid_res.get("type"))
        print("Hybrid Chat Answer:", hybrid_res.get("answer"))
        print("Generated SQL:", hybrid_res.get("generated_sql"))

        print("\nSUCCESS: All backend tests passed!")
    except Exception as e:
        print(f"\nERROR: Test failed: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_all()
