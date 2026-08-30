from typing import Dict, Any
from app.core.llm_client import llm_client
from app.services.sql_service import generate_sql
from app.services.query_service import run_sql
from app.models.chat_history import ChatHistory

def generate_answer_from_sql(question: str, sql_query: str, results: list) -> str:
    if not results:
        return f"No employee records matched your query in the database."

    formatted_rows = []
    for r in results:
        formatted_rows.append(", ".join([f"{k}: {v}" for k, v in r.items()]))

    data_str = "\n".join(formatted_rows)

    prompt = f"""
    You are the AI SQL Employee Assistant.
    Answer the user question accurately based ONLY on the provided SQL query results.
    
    User Question: {question}
    Executed SQL Query: {sql_query}
    Query Results:
    {data_str}
    
    Instructions:
    - Provide a concise, clear markdown response (bullet points or tables where appropriate).
    - State exact employee names, salaries, departments, or counts as returned in the query results.
    """
    return llm_client.invoke(prompt)

def process_sql_chat(db, question: str) -> Dict[str, Any]:
    try:
        sql_query = generate_sql(question)
        results = run_sql(db, sql_query)
        answer = generate_answer_from_sql(question, sql_query, results)

        try:
            history = ChatHistory(question=question, answer=answer)
            db.add(history)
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