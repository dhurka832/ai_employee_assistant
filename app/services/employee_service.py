from sqlalchemy.orm import Session
from sqlalchemy import or_, func
from app.models.employee import Employee
from app.schemas.employee import EmployeeCreate, EmployeeUpdate
from typing import Optional, List, Dict, Any

def create_employee(db: Session, employee_data: EmployeeCreate) -> Employee:
    """Create a new employee record."""
    data = employee_data.model_dump() if hasattr(employee_data, 'model_dump') else employee_data.dict()
    employee = Employee(**data)
    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee

def get_employee_by_id(db: Session, employee_id: int) -> Optional[Employee]:
    """Retrieve an employee by ID."""
    return db.query(Employee).filter(Employee.id == employee_id).first()

def get_all_employees(db: Session, skip: int = 0, limit: int = 100) -> List[Employee]:
    """Retrieve list of all employees with pagination."""
    return db.query(Employee).offset(skip).limit(limit).all()

def search_employee_by_name(db: Session, name: str) -> List[Employee]:
    """Search employees by name substring."""
    return db.query(Employee).filter(Employee.name.ilike(f"%{name}%")).all()

def search_by_department(db: Session, department: str) -> List[Employee]:
    """Search employees by department."""
    return db.query(Employee).filter(Employee.department.ilike(f"%{department}%")).all()

def search_employees_advanced(
    db: Session,
    query: Optional[str] = None,
    department: Optional[str] = None,
    designation: Optional[str] = None,
    min_salary: Optional[float] = None,
    max_salary: Optional[float] = None,
    min_experience: Optional[int] = None,
    max_experience: Optional[int] = None,
    skip: int = 0,
    limit: int = 100
) -> Dict[str, Any]:
    """Advanced structured multi-parameter search for HR."""
    db_query = db.query(Employee)
    
    if query:
        search_pattern = f"%{query}%"
        db_query = db_query.filter(
            or_(
                Employee.name.ilike(search_pattern),
                Employee.email.ilike(search_pattern),
                Employee.department.ilike(search_pattern),
                Employee.designation.ilike(search_pattern)
            )
        )
        
    if department:
        db_query = db_query.filter(Employee.department.ilike(f"%{department}%"))
        
    if designation:
        db_query = db_query.filter(Employee.designation.ilike(f"%{designation}%"))
        
    if min_salary is not None:
        db_query = db_query.filter(Employee.salary >= min_salary)
        
    if max_salary is not None:
        db_query = db_query.filter(Employee.salary <= max_salary)
        
    if min_experience is not None:
        db_query = db_query.filter(Employee.experience >= min_experience)
        
    if max_experience is not None:
        db_query = db_query.filter(Employee.experience <= max_experience)
        
    total = db_query.count()
    employees = db_query.offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "employees": employees
    }

def update_employee(db: Session, employee_id: int, employee_update: EmployeeUpdate) -> Optional[Employee]:
    """Update employee record."""
    employee = get_employee_by_id(db, employee_id)
    if not employee:
        return None
    
    update_data = employee_update.model_dump(exclude_unset=True) if hasattr(employee_update, 'model_dump') else employee_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(employee, key, value)
        
    db.commit()
    db.refresh(employee)
    return employee

def delete_employee(db: Session, employee_id: int) -> bool:
    """Delete employee record by ID."""
    employee = get_employee_by_id(db, employee_id)
    if not employee:
        return False
    db.delete(employee)
    db.commit()
    return True

def get_employee_stats(db: Session) -> Dict[str, Any]:
    """Get high level statistics for HR Dashboard."""
    total_employees = db.query(func.count(Employee.id)).scalar() or 0
    avg_salary = db.query(func.avg(Employee.salary)).scalar() or 0.0
    avg_experience = db.query(func.avg(Employee.experience)).scalar() or 0.0
    
    dept_counts = (
        db.query(Employee.department, func.count(Employee.id))
        .group_by(Employee.department)
        .all()
    )
    
    return {
        "total_employees": total_employees,
        "avg_salary": round(float(avg_salary), 2),
        "avg_experience": round(float(avg_experience), 1),
        "department_distribution": {dept: count for dept, count in dept_counts if dept}
    }