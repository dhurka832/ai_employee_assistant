import logging
from typing import Dict, Any
from app.core.llm_client import llm_client
from app.services.sql_service import generate_sql
from app.services.query_service import run_sql
from app.services.rag_service import retrieve_context
from app.models.chat_history import ChatHistory

logger = logging.getLogger(__name__)

def classify_question(question: str) -> str:
    """Classify user query into employee, policy, or hybrid intent."""
    prompt = f"""
    You are an intent classification assistant for an HR Employee System.
    Classify the user question into exactly ONE category:
    
    Category definitions:
    - employee: Questions about specific employee details (names, salaries, departments, designations, experience, emails, lists of staff).
    - policy: Questions about company rules, leave policies, refunds, benefits, holidays, work hours, attendance.
    - hybrid: Questions asking for BOTH specific employee details AND company policy information together.
    
    Question: {question}
    
    Return ONLY one word: employee, policy, or hybrid.
    """
    try:
        raw = llm_client.invoke(prompt).strip().lower()
        for cat in ["employee", "policy", "hybrid"]:
            if cat in raw:
                return cat
        return "hybrid"
    except Exception as e:
        logger.error(f"Classification error: {e}")
        return "hybrid"

def get_employee_context(db, question: str) -> Dict[str, Any]:
    """Retrieve structured employee context by executing generated SQL."""
    try:
        sql_query = generate_sql(question)
        results = run_sql(db, sql_query)
        
        if not results:
            return {"text": "No matching employee records found in the database.", "data": [], "sql": sql_query}
            
        formatted_rows = []
        for r in results:
            formatted_rows.append(", ".join([f"{k}: {v}" for k, v in r.items()]))
            
        return {
            "text": "\n".join(formatted_rows),
            "data": results,
            "sql": sql_query
        }
    except Exception as e:
        logger.error(f"Employee DB context retrieval error: {e}")
        return {"text": f"Database query error: {str(e)}", "data": [], "sql": ""}

def generate_final_answer(question: str, employee_context: str = "", policy_context: str = "") -> str:
    """Synthesize final user-facing response using retrieved contexts."""
    prompt = f"""
    You are the AI Employee & HR Assistant for our company.
    Synthesize a helpful, professional, and accurate response based on the provided data.
    
    Database Employee Context:
    {employee_context if employee_context else "N/A"}
    
    Company Policy Context:
    {policy_context if policy_context else "N/A"}
    
    User Question: {question}
    
    Instructions:
    - Provide a concise and well-formatted answer using markdown (bullet points or tables if listing multiple items).
    - If employee data is available, present names, departments, and details clearly.
    - If policy data is available, cite policy details accurately.
    """
    return llm_client.invoke(prompt)

def hybrid_chat(db, question: str) -> Dict[str, Any]:
    """Main orchestrator for hybrid HR assistant queries."""
    category = classify_question(question)
    logger.info(f"Query: '{question}' | Category: '{category}'")

    employee_info = {"text": "", "data": [], "sql": ""}
    policy_info = {"context": "", "sources": []}
    sources = []

    if category == "employee":
        employee_info = get_employee_context(db, question)
        if employee_info["data"]:
            answer = generate_final_answer(question, employee_context=employee_info["text"])
        else:
            answer = "No employee records matched your query in the database."
            
    elif category == "policy":
        policy_info = retrieve_context(question)
        sources = policy_info.get("sources", [])
        answer = generate_final_answer(question, policy_context=policy_info.get("context", ""))
        
    else:  # hybrid
        employee_info = get_employee_context(db, question)
        policy_info = retrieve_context(question)
        sources = policy_info.get("sources", [])
        answer = generate_final_answer(
            question,
            employee_context=employee_info.get("text", ""),
            policy_context=policy_info.get("context", "")
        )

    # Persist chat history
    try:
        history = ChatHistory(question=question, answer=answer)
        db.add(history)
        db.commit()
    except Exception as e:
        logger.error(f"Failed to record chat history: {e}")
        db.rollback()

    return {
        "type": category,
        "answer": answer,
        "sources": sources,
        "employee_data": employee_info.get("data", []),
        "generated_sql": employee_info.get("sql", "")
    }
