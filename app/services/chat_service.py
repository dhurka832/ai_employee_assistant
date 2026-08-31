from typing import Dict, Any
from app.core.llm_client import llm_client
from app.services.sql_service import generate_sql
from app.services.query_service import run_sql
from app.models.chat_history import ChatHistory

def generate_answer_from_sql(question: str, sql_query: str, results: list) -> str:
    if not results:
        return "No employee records matched your query in the database."

    data_str = "\n".join([", ".join([f"{k}: {v}" for k, v in r.items()]) for r in results])
    prompt = f"""You are an AI Employee Assistant.
        Answer the user question concisely using ONLY the SQL query results below.

        Question: {question}
        Executed SQL: {sql_query}
        Results:
        {data_str}

        Instructions:
        - Provide a clear markdown response (bullet points or tables).
        - Include exact names, salaries, departments, or counts from results."""
    return llm_client.invoke(prompt)

def process_sql_chat(db, question: str) -> Dict[str, Any]:
    try:
        sql_query = generate_sql(question)
        results = run_sql(db, sql_query)
        answer = generate_answer_from_sql(question, sql_query, results)

        try:
            db.add(ChatHistory(question=question, answer=answer))
            db.commit()
        except Exception:
            db.rollback()

        return {
            "type": "sql",
            "answer": answer,
            "employee_data": results,
            "generated_sql": sql_query
        }
    except Exception as e:
        return {
            "type": "sql",
            "answer": f"Error processing query: {str(e)}",
            "employee_data": [],
            "generated_sql": ""
        }