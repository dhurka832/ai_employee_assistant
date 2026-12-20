import json
from typing import Any, Dict, List, Optional
from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver
from sqlalchemy.orm import Session

from app.core.llm_client import llm_client
from app.models.chat_history import ChatHistory
from app.schemas.employee import EmployeeCreate, EmployeeUpdate
from app.services import employee_service

_CHECKPOINTER = InMemorySaver()

ADMIN_SYSTEM_PROMPT = """You are the AI Powered Employee Database Assistant.
You are assisting an ADMIN user who can search, filter, analyze, add, update, and delete employee records.

Rules:
- Use the provided tools to read or modify PostgreSQL employee records. Never invent employee data.
- Before updating or deleting an employee by name, search for them first to get their exact employee ID.
- Respond clearly in concise Markdown (tables or bullet points when listing employees).
"""

USER_SYSTEM_PROMPT = """You are the AI Powered Employee Database Assistant.
You are assisting a NORMAL USER with READ-ONLY access.
They can search, filter, and view statistics about employee records, but they are NOT allowed to add, edit, or delete employee data.

Rules:
- Use the provided read tools to answer questions accurately. Never invent employee data.
- If the user asks to add, edit, update, or delete any employee record, politely explain that only Admin users can modify employee details.
- Respond clearly in concise Markdown (tables or bullet points when listing employees).
"""


def _serialize_employee(emp) -> Dict[str, Any]:
    return {
        "id": emp.id,
        "name": emp.name,
        "email": emp.email,
        "department": emp.department,
        "designation": emp.designation,
        "salary": emp.salary,
        "experience": emp.experience,
    }


def _build_tools(db: Session, is_admin: bool, tracker: Dict[str, Any]) -> List[Any]:
    @tool
    def search_employees(
        query: Optional[str] = None,
        department: Optional[str] = None,
        designation: Optional[str] = None,
        min_salary: Optional[float] = None,
        max_salary: Optional[float] = None,
        min_experience: Optional[int] = None,
        max_experience: Optional[int] = None,
    ) -> str:
        """Search and filter employees by keyword, department, designation, salary range, or experience range."""
        tracker["tools_used"].append("search_employees")
        res = employee_service.search_employees_advanced(
            db,
            query=query,
            department=department,
            designation=designation,
            min_salary=min_salary,
            max_salary=max_salary,
            min_experience=min_experience,
            max_experience=max_experience,
            limit=50,
        )
        return json.dumps(
            {
                "total": res["total"],
                "employees": [_serialize_employee(e) for e in res["employees"]],
            }
        )

    @tool
    def get_employee_stats() -> str:
        """Get overall employee statistics: total count, average salary, average experience, and department counts."""
        tracker["tools_used"].append("get_employee_stats")
        stats = employee_service.get_employee_stats(db)
        return json.dumps(stats)

    tools: List[Any] = [search_employees, get_employee_stats]

    if not is_admin:
        return tools

    @tool
    def add_employee(
        name: str,
        email: str,
        department: str,
        designation: str,
        salary: float,
        experience: int,
    ) -> str:
        """Add a new employee record to the database (Admin only)."""
        tracker["tools_used"].append("add_employee")
        try:
            payload = EmployeeCreate(
                name=name,
                email=email,
                department=department,
                designation=designation,
                salary=salary,
                experience=experience,
            )
            created = employee_service.create_employee(db, payload)
            tracker["data_modified"] = True
            return json.dumps({"status": "created", "employee": _serialize_employee(created)})
        except Exception as exc:
            db.rollback()
            return json.dumps({"error": str(exc)})

    @tool
    def update_employee(
        employee_id: int,
        name: Optional[str] = None,
        email: Optional[str] = None,
        department: Optional[str] = None,
        designation: Optional[str] = None,
        salary: Optional[float] = None,
        experience: Optional[int] = None,
    ) -> str:
        """Update an existing employee's details by employee_id (Admin only)."""
        tracker["tools_used"].append("update_employee")
        try:
            payload = EmployeeUpdate(
                name=name,
                email=email,
                department=department,
                designation=designation,
                salary=salary,
                experience=experience,
            )
            updated = employee_service.update_employee(db, employee_id, payload)
            if not updated:
                return json.dumps({"error": f"Employee ID {employee_id} not found."})
            tracker["data_modified"] = True
            return json.dumps({"status": "updated", "employee": _serialize_employee(updated)})
        except Exception as exc:
            db.rollback()
            return json.dumps({"error": str(exc)})

    @tool
    def delete_employee(employee_id: int) -> str:
        """Delete an employee record by employee_id (Admin only)."""
        tracker["tools_used"].append("delete_employee")
        try:
            deleted = employee_service.delete_employee(db, employee_id)
            if not deleted:
                return json.dumps({"error": f"Employee ID {employee_id} not found."})
            tracker["data_modified"] = True
            return json.dumps({"status": "deleted", "employee_id": employee_id})
        except Exception as exc:
            db.rollback()
            return json.dumps({"error": str(exc)})

    tools.extend([add_employee, update_employee, delete_employee])
    return tools


def run_employee_agent(
    db: Session,
    question: str,
    user: Dict[str, Any],
    session_id: str = "default",
) -> Dict[str, Any]:
    role = user.get("role", "user")
    is_admin = role == "admin"
    tracker: Dict[str, Any] = {"tools_used": [], "data_modified": False}

    tools = _build_tools(db, is_admin=is_admin, tracker=tracker)
    system_prompt = ADMIN_SYSTEM_PROMPT if is_admin else USER_SYSTEM_PROMPT

    agent = create_agent(
        model=llm_client.llm,
        tools=tools,
        system_prompt=system_prompt,
        checkpointer=_CHECKPOINTER,
    )

    thread_id = f"{user.get('email', 'anon')}:{role}:{session_id}"

    try:
        result = agent.invoke(
            {"messages": [{"role": "user", "content": question}]},
            config={"configurable": {"thread_id": thread_id}},
        )
        messages = result.get("messages", [])
        answer = messages[-1].content if messages else "No response generated."
        if isinstance(answer, list):
            answer = "\n".join(
                part.get("text", str(part)) if isinstance(part, dict) else str(part)
                for part in answer
            )
    except Exception as exc:
        answer = f"Error running AI assistant: {exc}"

    unique_tools = list(dict.fromkeys(tracker["tools_used"]))

    try:
        db.add(
            ChatHistory(
                user_email=user.get("email"),
                user_role=role,
                question=question,
                answer=str(answer),
                tools_used=", ".join(unique_tools),
            )
        )
        db.commit()
    except Exception:
        db.rollback()

    return {
        "answer": str(answer),
        "tools_used": unique_tools,
        "data_modified": tracker["data_modified"],
        "role": role,
    }
