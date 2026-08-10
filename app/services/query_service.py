from sqlalchemy import text
import logging

logger = logging.getLogger(__name__)

def run_sql(db, sql_query: str):
    """Execute raw SQL query safely against DB session and return list of dictionaries."""
    try:
        result = db.execute(text(sql_query))
        rows = result.fetchall()
        logger.info(f"Executed SQL: {sql_query} | Returned {len(rows)} rows")
        
        return [dict(row._mapping) for row in rows]
    except Exception as e:
        logger.error(f"Failed to execute SQL '{sql_query}': {e}")
        return []