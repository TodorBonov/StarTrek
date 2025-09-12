"""
Validation utilities for input validation.
Provides functions to validate various types of input.
"""

import os
from typing import Tuple, Optional
from werkzeug.datastructures import FileStorage

from config import config


def validate_audio_file(file: Optional[FileStorage]) -> Tuple[bool, str]:
    """
    Validate uploaded audio file.
    
    Args:
        file: Uploaded file object
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    if not file:
        return False, config.ERROR_MESSAGES['missing_file']
    
    if not file.filename:
        return False, "No filename provided"
    
    # Check file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in config.SUPPORTED_AUDIO_FORMATS and file_ext != '.wav':
        return False, f"Unsupported audio format: {file_ext}. Supported formats: {', '.join(config.SUPPORTED_AUDIO_FORMATS)}"
    
    return True, ""


def validate_text_input(text: Optional[str]) -> Tuple[bool, str]:
    """
    Validate text input for SQL generation.
    
    Args:
        text: Text input to validate
        
    Returns:
        Tuple of (is_valid, error_message)
    """
    if not text:
        return False, config.ERROR_MESSAGES['missing_text']
    
    text = text.strip()
    if not text:
        return False, "Text input cannot be empty"
    
    if len(text) < 3:
        return False, "Text input too short (minimum 3 characters)"
    
    if len(text) > 1000:
        return False, "Text input too long (maximum 1000 characters)"
    
    return True, ""


def validate_api_key() -> Tuple[bool, str]:
    """
    Validate if API key is configured.
    
    Returns:
        Tuple of (is_valid, error_message)
    """
    if not config.OPENAI_API_KEY:
        return False, config.ERROR_MESSAGES['api_key_missing']
    
    if not config.OPENAI_API_KEY.strip():
        return False, "API key is empty"
    
    return True, ""
