"""
Refactored Flask application for Star Trek Voice-to-SQL.
Uses service-oriented architecture with improved maintainability.
"""

import os
import pathlib
from flask import Flask, request
from werkzeug.utils import secure_filename

from config import config
from services import AudioService, DatabaseService, AIService
from utils import (
    create_error_response, 
    create_success_response, 
    create_voice_response, 
    create_transcription_response,
    validate_audio_file, 
    validate_text_input, 
    validate_api_key
)

# Initialize Flask app
app = Flask(__name__)

# Initialize services
audio_service = AudioService()
database_service = DatabaseService()

# Initialize AI service (may fail if no API key)
try:
    ai_service = AIService()
    ai_available = True
except ValueError:
    ai_service = None
    ai_available = False
    print("⚠️  AI service not available - OpenAI API key not configured")


@app.route("/health")
def health():
    """Health check endpoint."""
    return create_success_response({
        "status": "healthy",
        "service": "startrek-backend",
        "ai_available": ai_available
    })


@app.route("/")
def index():
    """Root endpoint."""
    return create_success_response({
        "message": "Star Trek Backend API",
        "status": "running",
        "ai_available": ai_available
    })


@app.route("/submit", methods=['POST'])
def submit():
    """Submit audio file for voice-to-SQL processing."""
    try:
        # Validate audio file
        is_valid, error_msg = validate_audio_file(request.files.get("audio"))
        if not is_valid:
            return create_error_response("validation_error", error_msg)
        
        # Check if AI service is available
        if not ai_available:
            return create_error_response(
                "service_unavailable", 
                "AI service not available. Please configure OpenAI API key.",
                status_code=503
            )
        
        # Save uploaded file
        file = request.files.get("audio")
        filename = secure_filename(file.filename)
        
        uploads_dir = os.path.join(pathlib.Path().absolute(), 'uploads')
        os.makedirs(uploads_dir, exist_ok=True)
        audio_path = os.path.join(uploads_dir, filename)
        file.save(audio_path)
        
        try:
            # Process voice input
            text, error_msg = audio_service.process_voice_input(audio_path)
            if not text:
                return create_error_response("speech_not_recognized", error_msg)
            
            # Generate SQL
            schema = database_service.get_database_schema()
            sql = ai_service.generate_sql(text, schema)
            
            # Execute query
            columns, rows = database_service.execute_query(sql)
            
            return create_voice_response(text, sql, columns, rows)
            
        finally:
            # Clean up uploaded file
            try:
                os.remove(audio_path)
            except:
                pass
                
    except Exception as e:
        print(f"Error in submit: {e}")
        return create_error_response("internal_error", str(e), status_code=500)


@app.route("/transcribe", methods=['POST'])
def transcribe():
    """Transcribe audio file without SQL generation."""
    try:
        # Validate audio file
        is_valid, error_msg = validate_audio_file(request.files.get("audio"))
        if not is_valid:
            return create_error_response("validation_error", error_msg)
        
        # Save uploaded file
        file = request.files.get("audio")
        filename = secure_filename(file.filename)
        
        uploads_dir = os.path.join(pathlib.Path().absolute(), 'uploads')
        os.makedirs(uploads_dir, exist_ok=True)
        audio_path = os.path.join(uploads_dir, filename)
        file.save(audio_path)
        
        try:
            # Process voice input
            text, error_msg = audio_service.process_voice_input(audio_path)
            if not text:
                return create_error_response("speech_not_recognized", error_msg)
            
            return create_transcription_response(text)
            
        finally:
            # Clean up uploaded file
            try:
                os.remove(audio_path)
            except:
                pass
                
    except Exception as e:
        print(f"Error in transcribe: {e}")
        return create_error_response("internal_error", str(e), status_code=500)


@app.route("/submit_text", methods=['POST'])
def submit_text():
    """Submit text directly for SQL generation."""
    try:
        # Get and validate text input
        data = request.get_json(silent=True) or {}
        text = data.get("text", "").strip()
        
        is_valid, error_msg = validate_text_input(text)
        if not is_valid:
            return create_error_response("validation_error", error_msg)
        
        # Check if AI service is available
        if not ai_available:
            return create_error_response(
                "service_unavailable", 
                "AI service not available. Please configure OpenAI API key.",
                status_code=503
            )
        
        # Generate SQL
        schema = database_service.get_database_schema()
        sql = ai_service.generate_sql(text, schema)
        
        # Execute query
        columns, rows = database_service.execute_query(sql)
        
        return create_voice_response(text, sql, columns, rows)
        
    except Exception as e:
        print(f"Error in submit_text: {e}")
        return create_error_response("internal_error", str(e), status_code=500)


@app.route("/test_audio", methods=['POST'])
def test_audio():
    """Test endpoint for debugging audio issues."""
    try:
        # Validate audio file
        is_valid, error_msg = validate_audio_file(request.files.get("audio"))
        if not is_valid:
            return create_error_response("validation_error", error_msg)
        
        # Save uploaded file
        file = request.files.get("audio")
        filename = secure_filename(file.filename)
        
        uploads_dir = os.path.join(pathlib.Path().absolute(), 'uploads')
        os.makedirs(uploads_dir, exist_ok=True)
        audio_path = os.path.join(uploads_dir, filename)
        file.save(audio_path)
        
        try:
            # Test audio processing
            text, error_msg = audio_service.process_voice_input(audio_path)
            
            if text:
                return create_success_response({
                    "success": True,
                    "text": text,
                    "message": "Audio processed successfully"
                })
            else:
                return create_error_response("audio_processing_failed", error_msg)
                
        finally:
            # Clean up uploaded file
            try:
                os.remove(audio_path)
            except:
                pass
                
    except Exception as e:
        print(f"Error in test_audio: {e}")
        return create_error_response("internal_error", str(e), status_code=500)


@app.route("/status")
def status():
    """Get application status and configuration."""
    return create_success_response({
        "ai_available": ai_available,
        "database_connected": database_service.test_connection(),
        "audio_conversion_available": audio_service.audio_conversion_available,
        "supported_formats": config.SUPPORTED_AUDIO_FORMATS
    })


if __name__ == '__main__':
    print("🚀 Starting Star Trek Backend API...")
    print(f"✅ AI Service Available: {ai_available}")
    print(f"✅ Database Connected: {database_service.test_connection()}")
    print(f"✅ Audio Conversion: {audio_service.audio_conversion_available}")
    
    app.run(host='0.0.0.0', port=5000, debug=config.FLASK_DEBUG)
