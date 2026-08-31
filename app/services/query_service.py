from sqlalchemy import text

def run_sql(db, sql_query: str):
    try:
        result = db.execute(text(sql_query))
        return [dict(row._mapping) for row in result.fetchall()]
    except Exception:
        return []