"""
Database service for SQL operations and schema management.
Handles database connections, queries, and schema retrieval.
"""

import psycopg2 as psycopg
from typing import List, Tuple, Optional
from contextlib import contextmanager

from config import config


class DatabaseService:
    """Service for handling database operations."""
    
    def __init__(self):
        """Initialize the database service."""
        self.connection_string = config.database_url
    
    @contextmanager
    def get_connection(self):
        """
        Context manager for database connections.
        
        Yields:
            Database connection object
        """
        conn = None
        try:
            conn = psycopg.connect(self.connection_string)
            # Set the default search path to 'lab' schema
            with conn.cursor() as cur:
                cur.execute(f"SET search_path TO {config.DEFAULT_SCHEMA}, public;")
            yield conn
        except Exception as e:
            if conn:
                conn.rollback()
            raise e
        finally:
            if conn:
                conn.close()
    
    def get_database_schema(self) -> str:
        """
        Dynamically query the database to get the current schema.
        
        Returns:
            String representation of the database schema
        """
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cur:
                    # Get all tables in the current schema
                    cur.execute("""
                        SELECT table_name 
                        FROM information_schema.tables 
                        WHERE table_schema = %s 
                        ORDER BY table_name;
                    """, (config.DEFAULT_SCHEMA,))
                    tables = cur.fetchall()
                    
                    schema_info = []
                    for table in tables:
                        table_name = table[0]
                        # Get column information for each table
                        cur.execute("""
                            SELECT column_name, data_type, is_nullable, column_default
                            FROM information_schema.columns 
                            WHERE table_schema = %s AND table_name = %s
                            ORDER BY ordinal_position;
                        """, (config.DEFAULT_SCHEMA, table_name))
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
    
    def execute_query(self, query: str) -> Tuple[List[str], List[Tuple]]:
        """
        Execute a SQL query and return results.
        
        Args:
            query: SQL query to execute
            
        Returns:
            Tuple of (column_names, rows)
        """
        with self.get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(query)
                rows = cur.fetchall()
                column_names = [desc[0] for desc in cur.description]
                return column_names, rows
    
    def test_connection(self) -> bool:
        """
        Test database connection.
        
        Returns:
            True if connection successful, False otherwise
        """
        try:
            with self.get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1")
                    return True
        except Exception as e:
            print(f"Database connection test failed: {e}")
            return False
