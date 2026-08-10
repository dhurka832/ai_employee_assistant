from pydantic import BaseModel, EmailStr
from typing import Optional, List

class EmployeeBase(BaseModel):
    name: str
    email: EmailStr
    department: str
    designation: str
    salary: float
    experience: int

class EmployeeCreate(EmployeeBase):
    pass

class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    experience: Optional[int] = None

class EmployeeResponse(EmployeeBase):
    id: int

    class Config:
        from_attributes = True

class EmployeeFilterParams(BaseModel):
    query: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    min_salary: Optional[float] = None
    max_salary: Optional[float] = None
    min_experience: Optional[int] = None
    max_experience: Optional[int] = None
    skip: int = 0
    limit: int = 100

class EmployeeListResponse(BaseModel):
    total: int
    employees: List[EmployeeResponse]