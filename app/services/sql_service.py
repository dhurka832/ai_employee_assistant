import re
from app.core.llm_client import llm_client

FALLBACK_SQL = "SELECT id, name, email, department, designation, salary, experience FROM employees LIMIT 20;"

def generate_sql(question: str) -> str:
    prompt = f"""You are an expert SQL engineer.
    Table: employees (id, name, email, department, designation, salary, experience)

    Task: Translate the question to a valid SQLite SELECT query.
    Rules:
    - Return ONLY raw executable SQL. No markdown or explanation.
    - Must be a SELECT query.

    Question: {question}
    SQL:"""
    try:
        raw = llm_client.invoke(prompt).strip()
        sql = re.sub(r"```(?:sql)?", "", raw, flags=re.IGNORECASE).replace("```", "").strip()
        return sql if sql.upper().startswith("SELECT") else FALLBACK_SQL
    except Exception:
        return FALLBACK_SQL