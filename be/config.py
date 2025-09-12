"""
Configuration management for Star Trek Voice-to-SQL application.
Centralizes all configuration settings and environment variables.
"""

import os
from typing import Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


class Config:
    """Application configuration class."""
    
    # Database Configuration
    DB_HOST: str = os.getenv('DB_HOST', 'postgres')
    DB_PORT: int = int(os.getenv('DB_PORT', '5432'))
    DB_NAME: str = os.getenv('DB_NAME', 'startrek_db')
    DB_USER: str = os.getenv('DB_USER', 'startrek_user')
    DB_PASSWORD: str = os.getenv('DB_PASSWORD', 'startrek_password')
    
    @property
    def database_url(self) -> str:
        """Get the complete database connection string."""
        return f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
    
    # Flask Configuration
    FLASK_ENV: str = os.getenv('FLASK_ENV', 'development')
    FLASK_DEBUG: bool = os.getenv('FLASK_DEBUG', '1').lower() in ('true', '1', 'yes')
    FLASK_APP: str = os.getenv('FLASK_APP', 'app.py')
    
    # OpenAI Configuration
    OPENAI_API_KEY: Optional[str] = os.getenv('OPENAI_API_KEY')
    OPENAI_MODEL: str = os.getenv('OPENAI_MODEL', 'gpt-4o')
    
    # Application Settings
    UPLOAD_FOLDER: str = os.getenv('UPLOAD_FOLDER', './uploads')
    MAX_CONTENT_LENGTH: int = int(os.getenv('MAX_CONTENT_LENGTH', '16777216'))  # 16MB
    
    # Audio Processing Settings
    AUDIO_CONVERSION_AVAILABLE: bool = True
    SUPPORTED_AUDIO_FORMATS: list = [
        '.mp3', '.m4a', '.aac', '.ogg', '.webm', '.mp4', '.opus', '.webmcodecsopus'
    ]
    
    # Speech Recognition Settings
    SPEECH_ENERGY_THRESHOLD: int = 300
    SPEECH_PAUSE_THRESHOLD: float = 0.8
    SPEECH_DYNAMIC_ENERGY: bool = True
    
    # Database Schema
    DEFAULT_SCHEMA: str = 'lab'
    
    # Error Messages
    ERROR_MESSAGES = {
        'missing_file': "missing file 'audio'",
        'missing_text': "missing field 'text'",
        'speech_not_recognized': "speech not recognized",
        'api_key_missing': "OpenAI API key not configured",
        'database_error': "Database connection error",
        'audio_conversion_failed': "Audio conversion failed",
        'invalid_audio_format': "Unsupported audio format"
    }
    
    # Troubleshooting Tips
    TROUBLESHOOTING_TIPS = [
        "Ensure your microphone is working and not muted",
        "Speak clearly and at a normal volume",
        "Reduce background noise",
        "Try recording in a quieter environment",
        "Check if the audio file was uploaded correctly"
    ]


# Global config instance
config = Config()
