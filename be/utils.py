from openai import OpenAI
import psycopg2 as psycopg
import os
from dotenv import load_dotenv
import re

# Load environment variables from .env file
load_dotenv()

def get_database_schema():
    """Dynamically query the database to get the current schema"""
    try:
        conn_str = os.environ['CONN_STR']
        with psycopg.connect(conn_str) as conn:
            # Set the default search path to 'lab' schema
            with conn.cursor() as cur:
                cur.execute("SET search_path TO lab, public;")
            
            with conn.cursor() as cur:
                # Get all tables in the current schema
                cur.execute("""
                    SELECT table_name 
                    FROM information_schema.tables 
                    WHERE table_schema = 'lab' 
                    ORDER BY table_name;
                """)
                tables = cur.fetchall()
                
                schema_info = []
                for table in tables:
                    table_name = table[0]
                    # Get column information for each table
                    cur.execute("""
                        SELECT column_name, data_type, is_nullable, column_default
                        FROM information_schema.columns 
                        WHERE table_schema = 'lab' AND table_name = %s
                        ORDER BY ordinal_position;
                    """, (table_name,))
                    columns = cur.fetchall()
                    
                    table_schema = f"Table: {table_name}\n"
                    for col in columns:
                        nullable = "NULL" if col[2] == "YES" else "NOT NULL"
                        default = f" DEFAULT {col[3]}" if col[3] else ""
                        table_schema += f"  {col[0]} {col[1]} {nullable}{default}\n"
                    
                    schema_info.append(table_schema)
                
                return "\n".join(schema_info)
    except Exception as e:
        print(f"Error getting schema: {e}")
        return "Error: Could not retrieve database schema"

client = OpenAI()
prompt = """
### Instructions:
Your task is to convert a question into a SQL query, given a Postgres database schema.
### Input:
Generate a SQL query that answers the request `{question}`. No markdown. The query should be directly passable to postgres.
This query will run on a database with the following schema:

{definition}

### Important Notes:
- Use the EXACT table names and column names as shown in the schema above
- Column names are case-sensitive and may contain spaces (use double quotes: "Column Name")
- The default search path is set to 'lab' schema, so you can use table names directly
- Only generate SELECT queries (no INSERT, UPDATE, DELETE)
- Use proper SQL syntax for PostgreSQL
- Pay attention to the exact case of column names in the schema

### Response:
Based on your instructions, here is the SQL query I have generated to answer the request. `{question}`:

"""

def _clean_sql_response(raw_response: str) -> str:
    """Extract and sanitize SQL from an LLM response.

    - Prefer content inside triple backticks if present
    - Strip code fences and language hints
    - Take only the first statement
    - Enforce SELECT-only to protect the database
    """
    text = raw_response or ""

    # Extract inside ``` ``` if present
    fence_match = re.search(r"```(?:sql)?\s*([\s\S]*?)```", text, flags=re.IGNORECASE)
    if fence_match:
        text = fence_match.group(1)

    # Remove leftover backticks or language tags
    text = re.sub(r"^```\s*sql\s*|```$", "", text.strip(), flags=re.IGNORECASE)

    # If the model returned preamble + SQL, try to grab from the first SELECT
    select_match = re.search(r"(?is)(select[\s\S]*)", text)
    if select_match:
        text = select_match.group(1).strip()

    # Keep only the first statement (split on semicolon)
    first_stmt = text.split(';', 1)[0].strip()

    if not first_stmt:
        raise ValueError("Empty SQL generated")

    # Enforce read-only: must start with SELECT
    if not first_stmt.lower().startswith("select"):
        raise ValueError("Only SELECT queries are allowed")

    return first_stmt


def generate_sql(question):
    # Get the current database schema dynamically
    schema = get_database_schema()
    
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": "You are a helpful assistant specialising in data analysis using a Postgres DB."},
            {"role": "user", "content": [
                {
                "type": "text",
                "text": prompt.format(question=question, definition=schema)
                },
            ]},
        ]
    )
    raw = response.choices[0].message.content
    cleaned = _clean_sql_response(raw)
    print(cleaned)
    return cleaned

def execute_query(query):
    conn_str = os.environ['CONN_STR']
    with psycopg.connect(conn_str) as conn:
        # Set the default search path to 'lab' schema
        with conn.cursor() as cur:
            cur.execute("SET search_path TO lab, public;")
        
        with conn.cursor() as cur:
            cur.execute(query)
            # Handle SELECT returning rows; for safety we only allow SELECT above
            rows = cur.fetchall()
            column_names = [desc[0] for desc in cur.description]
    return column_names, rows


# Test the setup when run directly
if __name__ == "__main__":
    print("✅ Utils module loaded successfully!")
    print(f"📁 SQL file loaded: {len(definition)} characters")
    print(f"🔑 OpenAI client initialized: {client is not None}")
    
    # Check if environment variables are set
    if os.environ.get('OPENAI_API_KEY'):
        print("✅ OPENAI_API_KEY is set")
    else:
        print("⚠️  OPENAI_API_KEY is not set")
    
    if os.environ.get('CONN_STR'):
        print("✅ CONN_STR is set")
    else:
        print("⚠️  CONN_STR is not set")
    
    # Test schema retrieval
    try:
        schema = get_database_schema()
        print(f"✅ Database schema retrieved successfully ({len(schema)} characters)")
        print("Schema preview:")
        print(schema[:200] + "..." if len(schema) > 200 else schema)
    except Exception as e:
        print(f"⚠️  Schema retrieval failed: {e}")
    
    print("\n🚀 Ready to use! Import this module to access generate_sql() and execute_query() functions.")
