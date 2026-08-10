from app.services.sql_service import generate_sql
from app.services.query_service import run_sql


def employee_chat(db, question: str):

    try:
        print("\n" + "=" * 50)
        print("QUESTION:", question)

        sql_query = generate_sql(question)
        print("Generated SQL:", sql_query)

        result = run_sql(db, sql_query)

        print("Query Result:", result)
        print("=" * 50 + "\n")

        return {
            "question": question,
            "generated_sql": sql_query,
            "result": result
        }

    except Exception as e:
        print("ERROR:", str(e))

        return {
            "error": str(e)
        }