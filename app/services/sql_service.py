import re
from app.core.llm_client import llm_client

def generate_sql(question: str) -> str:
    prompt = f"""
    You are an expert SQL engineer.
    
    Database Table: employees
    Columns:
    - id (INTEGER)
    - name (VARCHAR)
    - email (VARCHAR)
    - department (VARCHAR)
    - designation (VARCHAR)
    - salary (FLOAT/REAL)
    - experience (INTEGER)
    
    Rules:
    1. Generate a valid SQL SELECT query to answer the user question.
    2. ALWAYS include 'name' in SELECT fields unless counting.
    3. Use LIKE or ILIKE for partial text matching.
    4. ONLY return a SELECT query. Do NOT generate INSERT, UPDATE, DELETE, or DROP queries.
    5. Output ONLY raw executable SQL. Do NOT include markdown blocks or extra explanations.
    
    User Question: {question}
    
    SQL Query:
    """

    try:
        raw_output = llm_client.invoke(prompt)
        sql_query = raw_output.strip()

        sql_query = re.sub(r"```(?:sql)?", "", sql_query, flags=re.IGNORECASE).replace("```", "").strip()

        if not sql_query.upper().startswith("SELECT"):
            return "SELECT id, name, email, department, designation, salary, experience FROM employees LIMIT 20;"

        return sql_query
    except Exception:
        return "SELECT id, name, email, department, designation, salary, experience FROM employees LIMIT 20;"