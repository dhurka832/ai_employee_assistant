from sqlalchemy import text

def run_sql(db, sql_query: str):
    try:
        result = db.execute(text(sql_query))
        rows = result.fetchall()
        return [dict(row._mapping) for row in rows]
    except Exception:
        return []