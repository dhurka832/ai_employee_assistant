from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List

from app.core.database import get_db
from app.schemas.employee import EmployeeCreate, EmployeeUpdate, EmployeeResponse, EmployeeListResponse
from app.services.employee_service import (
    create_employee,
    get_employee_by_id,
    get_all_employees,
    search_employee_by_name,
    search_by_department,
    search_employees_advanced,
    update_employee,
    delete_employee,
    get_employee_stats
)

router = APIRouter(
    prefix="/employees",
    tags=["Employees"]
)

@router.post("/", response_model=EmployeeResponse, status_code=201)
def add_employee(employee: EmployeeCreate, db: Session = Depends(get_db)):
    """Create a new employee record."""
    return create_employee(db, employee)

@router.get("/", response_model=List[EmployeeResponse])
def get_employees(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get list of employees with pagination."""
    return get_all_employees(db, skip=skip, limit=limit)

@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    """Get summary statistics for HR Dashboard."""
    return get_employee_stats(db)

@router.get("/search", response_model=EmployeeListResponse)
def search_employees(
    query: Optional[str] = Query(None, description="General search term across name, email, department, designation"),
    department: Optional[str] = Query(None, description="Filter by department"),
    designation: Optional[str] = Query(None, description="Filter by designation"),
    min_salary: Optional[float] = Query(None, description="Minimum salary filter"),
    max_salary: Optional[float] = Query(None, description="Maximum salary filter"),
    min_experience: Optional[int] = Query(None, description="Minimum experience (years)"),
    max_experience: Optional[int] = Query(None, description="Maximum experience (years)"),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Structured multi-parameter search for HR users."""
    return search_employees_advanced(
        db,
        query=query,
        department=department,
        designation=designation,
        min_salary=min_salary,
        max_salary=max_salary,
        min_experience=min_experience,
        max_experience=max_experience,
        skip=skip,
        limit=limit
    )

@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(employee_id: int, db: Session = Depends(get_db)):
    """Get single employee details by ID."""
    employee = get_employee_by_id(db, employee_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee

@router.get("/search/name/{name}", response_model=List[EmployeeResponse])
def search_employee(name: str, db: Session = Depends(get_db)):
    """Legacy helper route: Search employee by name."""
    return search_employee_by_name(db, name)

@router.get("/department/{department}", response_model=List[EmployeeResponse])
def get_department_employees(department: str, db: Session = Depends(get_db)):
    """Legacy helper route: Search employees by department."""
    return search_by_department(db, department)

@router.put("/{employee_id}", response_model=EmployeeResponse)
def update_employee_record(employee_id: int, employee_data: EmployeeUpdate, db: Session = Depends(get_db)):
    """Update employee details."""
    updated = update_employee(db, employee_id, employee_data)
    if not updated:
        raise HTTPException(status_code=404, detail="Employee not found")
    return updated

@router.delete("/{employee_id}")
def remove_employee(employee_id: int, db: Session = Depends(get_db)):
    """Delete employee record."""
    success = delete_employee(db, employee_id)
    if not success:
        raise HTTPException(status_code=404, detail="Employee not found")
    return {"message": f"Employee {employee_id} deleted successfully"}