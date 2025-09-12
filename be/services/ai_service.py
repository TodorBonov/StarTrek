"""
AI service for OpenAI integration and SQL generation.
Handles natural language to SQL conversion using OpenAI API.
"""

import re
from typing import Optional
from openai import OpenAI

from config import config


class AIService:
    """Service for handling AI operations and SQL generation."""
    
    def __init__(self):
        """Initialize the AI service."""
        if not config.OPENAI_API_KEY:
            raise ValueError("OpenAI API key is required but not configured")
        
        self.client = OpenAI(api_key=config.OPENAI_API_KEY)
        self.model = config.OPENAI_MODEL
        self.prompt_template = self._create_prompt_template()
    
    def _create_prompt_template(self) -> str:
        """Create the prompt template for SQL generation."""
        return """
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
    
    def _clean_sql_response(self, raw_response: str) -> str:
        """
        Extract and sanitize SQL from an LLM response.
        
        Args:
            raw_response: Raw response from OpenAI
            
        Returns:
            Cleaned SQL query
            
        Raises:
            ValueError: If SQL cannot be extracted or is invalid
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
    
    def generate_sql(self, question: str, schema: str) -> str:
        """
        Generate SQL query from natural language question.
        
        Args:
            question: Natural language question
            schema: Database schema information
            
        Returns:
            Generated SQL query
            
        Raises:
            ValueError: If SQL generation fails
        """
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system", 
                        "content": "You are a helpful assistant specialising in data analysis using a Postgres DB."
                    },
                    {
                        "role": "user", 
                        "content": self.prompt_template.format(question=question, definition=schema)
                    }
                ]
            )
            
            raw_response = response.choices[0].message.content
            cleaned_sql = self._clean_sql_response(raw_response)
            
            print(f"Generated SQL: {cleaned_sql}")
            return cleaned_sql
            
        except Exception as e:
            print(f"Error generating SQL: {e}")
            raise ValueError(f"Failed to generate SQL: {str(e)}")
    
    def is_api_key_configured(self) -> bool:
        """
        Check if OpenAI API key is configured.
        
        Returns:
            True if API key is configured, False otherwise
        """
        return config.OPENAI_API_KEY is not None and config.OPENAI_API_KEY.strip() != ""
