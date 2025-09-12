"""
Response utilities for standardized API responses.
Provides consistent error and success response formatting.
"""

from typing import Dict, Any, Optional, List
from flask import jsonify

from config import config


def create_error_response(
    error_type: str, 
    message: str, 
    status_code: int = 400,
    troubleshooting: Optional[List[str]] = None
) -> tuple:
    """
    Create a standardized error response.
    
    Args:
        error_type: Type of error (e.g., 'validation_error', 'api_error')
        message: Error message
        status_code: HTTP status code
        troubleshooting: Optional troubleshooting tips
        
    Returns:
        Tuple of (jsonify response, status_code)
    """
    response = {
        "error": message,
        "error_type": error_type,
        "status": "error"
    }
    
    if troubleshooting:
        response["troubleshooting"] = troubleshooting
    elif error_type == "speech_not_recognized":
        response["troubleshooting"] = config.TROUBLESHOOTING_TIPS
    
    return jsonify(response), status_code


def create_success_response(
    data: Dict[str, Any],
    message: Optional[str] = None
) -> tuple:
    """
    Create a standardized success response.
    
    Args:
        data: Response data
        message: Optional success message
        
    Returns:
        Tuple of (jsonify response, status_code)
    """
    response = {
        "status": "success",
        "data": data
    }
    
    if message:
        response["message"] = message
    
    return jsonify(response), 200


def create_voice_response(
    text: str,
    sql: str,
    columns: List[str],
    rows: List[tuple]
) -> tuple:
    """
    Create a standardized voice processing response.
    
    Args:
        text: Recognized text
        sql: Generated SQL query
        columns: Database column names
        rows: Query results
        
    Returns:
        Tuple of (jsonify response, status_code)
    """
    return create_success_response({
        "text": text,
        "sql": sql,
        "columns": columns,
        "rows": rows
    })


def create_transcription_response(text: str) -> tuple:
    """
    Create a standardized transcription response.
    
    Args:
        text: Transcribed text
        
    Returns:
        Tuple of (jsonify response, status_code)
    """
    return create_success_response({
        "text": text
    })
