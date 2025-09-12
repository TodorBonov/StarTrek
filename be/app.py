from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename
import speech_recognition as sr
import os 
from os import path
import pathlib
from utils import generate_sql, execute_query

# Audio conversion imports
try:
    from pydub import AudioSegment
    AUDIO_CONVERSION_AVAILABLE = True
    print("✅ Audio conversion available with pydub")
except ImportError:
    AUDIO_CONVERSION_AVAILABLE = False
    print("Warning: pydub not available. Audio conversion will be limited.")
    print("Install with: pip install pydub")
    print("Note: pydub requires ffmpeg for audio conversion")

app = Flask(__name__)

# Health check endpoint
@app.route("/health")
def health():
    return jsonify({"status": "healthy", "service": "startrek-backend"})

@app.route("/")
def index():
    return jsonify({"message": "Star Trek Backend API", "status": "running"})

def convert_audio_to_wav(input_path, output_path):
    """Convert various audio formats to WAV format"""
    try:
        if AUDIO_CONVERSION_AVAILABLE:
            # Get file extension
            file_ext = os.path.splitext(input_path)[1].lower()
            print(f"🔄 Converting {file_ext} to WAV...")
            
            # Support more formats including WebM and Opus
            supported_formats = ['.mp3', '.m4a', '.aac', '.ogg', '.webm', '.mp4', '.opus', '.webmcodecsopus']
            
            if file_ext in supported_formats:
                print(f"✅ Format {file_ext} is supported for conversion")
                
                # Handle WebM/Opus files specially
                if file_ext in ['.webm', '.opus', '.webmcodecsopus']:
                    print(f"🎵 Processing WebM/Opus audio format...")
                    # Force WebM format for pydub
                    if file_ext == '.webmcodecsopus':
                        # Create a temporary file with .webm extension
                        temp_webm_path = input_path.replace('.webmcodecsopus', '_temp.webm')
                        import shutil
                        shutil.copy2(input_path, temp_webm_path)
                        input_path = temp_webm_path
                        print(f"🔄 Created temporary WebM file: {temp_webm_path}")
                
                audio = AudioSegment.from_file(input_path)
                print(f"✅ Audio loaded: {len(audio)} ms duration")
                
                # Export as WAV with standard parameters
                audio.export(output_path, format="wav", parameters=["-ar", "16000", "-ac", "1"])
                print(f"✅ Converted to WAV: {output_path}")
                
                # Clean up temporary file if created
                if 'temp_webm_path' in locals():
                    try:
                        os.remove(temp_webm_path)
                        print(f"🧹 Cleaned up temporary file: {temp_webm_path}")
                    except:
                        pass
                
                return True
            else:
                print(f"❌ File format {file_ext} not supported for conversion")
                print(f"Supported formats: {', '.join(supported_formats)}")
                return False
        else:
            print("❌ Audio conversion not available")
            return False
    except Exception as e:
        print(f"❌ Error converting audio: {e}")
        print(f"Error type: {type(e).__name__}")
        return False

def get_voice_input(path):
    recognizer = sr.Recognizer()
    
    # Adjust recognition parameters for better accuracy
    recognizer.energy_threshold = 300  # Lower threshold for better sensitivity
    recognizer.dynamic_energy_threshold = True
    recognizer.pause_threshold = 0.8  # Shorter pause threshold
    
    print(f"=== SPEECH RECOGNITION DEBUG ===")
    print(f"Processing audio file: {path}")
    print(f"File exists: {os.path.exists(path)}")
    print(f"File size: {os.path.getsize(path)} bytes")
    
    # Check file extension
    file_ext = os.path.splitext(path)[1].lower()
    print(f"File extension: {file_ext}")
    
    # Check if file is empty or too small
    if os.path.getsize(path) < 1000:  # Less than 1KB
        print("❌ Audio file is too small - likely corrupted or empty")
        return None
    
    # Try to read the audio file directly first
    try:
        with sr.AudioFile(path) as source:
            print("✅ Audio file opened successfully")
            print(f"Audio source duration: {source.DURATION} seconds")
            print(f"Audio source sample rate: {source.SAMPLE_RATE} Hz")
            print(f"Audio source sample width: {source.SAMPLE_WIDTH} bytes")
            print(f"Audio source channels: {source.CHANNELS}")
            
            audio = recognizer.record(source)
            print(f"✅ Audio recorded successfully: {len(audio.frame_data)} frames")
            print(f"Audio duration: {len(audio.frame_data) / (audio.sample_rate * audio.sample_width)} seconds")
            
            try:
                print("🧠 Attempting Google Speech Recognition...")
                text = recognizer.recognize_google(audio)
                print(f"✅ Successfully recognized: '{text}'")
                return text
            except sr.UnknownValueError:
                print("❌ Google Speech Recognition could not understand the audio")
                print("This usually means the audio quality is poor or speech is unclear")
                print("Try speaking more clearly or reducing background noise")
            except sr.RequestError as e:
                print(f"❌ Google Speech Recognition service error: {e}")
                print("This could be a network issue or service limitation")
                print("Check your internet connection")
    except Exception as e:
        print(f"❌ Error reading audio file directly: {e}")
        print(f"Error type: {type(e).__name__}")
        
        # If direct reading fails, try to convert the audio
        if AUDIO_CONVERSION_AVAILABLE:
            try:
                print("🔄 Attempting audio conversion...")
                # Create a temporary WAV file
                temp_wav_path = path + "_converted.wav"
                if convert_audio_to_wav(path, temp_wav_path):
                    print("Audio converted successfully, trying transcription...")
                    with sr.AudioFile(temp_wav_path) as source:
                        audio = recognizer.record(source)
                        try:
                            text = recognizer.recognize_google(audio)
                            print(f"Successfully recognized after conversion: '{text}'")
                            # Clean up temporary file
                            try:
                                os.remove(temp_wav_path)
                            except:
                                pass
                            return text
                        except sr.UnknownValueError:
                            print("Could not understand the converted audio either")
                        except sr.RequestError as e:
                            print(f"Service error with converted audio: {e}")
                    
                    # Clean up temporary file
                    try:
                        os.remove(temp_wav_path)
                    except:
                        pass
                else:
                    print("Audio conversion failed")
            except Exception as conv_e:
                print(f"Error during audio conversion: {conv_e}")
        else:
            print("Audio conversion not available - install pydub for better format support")
    
    print("❌ All speech recognition attempts failed")
    print("=== END SPEECH RECOGNITION DEBUG ===")
    return None
        
@app.route("/submit", methods=['POST'])
def submit():
    try:
        print("audio submitted")
        file = request.files.get("audio")
        if not file:
            return jsonify({"error": "missing file 'audio'"}), 400

        filename = secure_filename(file.filename)

        uploads_dir = os.path.join(pathlib.Path().absolute(), 'uploads')
        os.makedirs(uploads_dir, exist_ok=True)
        audio_path = os.path.join(uploads_dir, filename)
        file.save(audio_path)

        text = get_voice_input(audio_path)
        print("You said:", text)
        try:
            os.remove(audio_path)
        except Exception:
            pass

        if not text:
            return jsonify({
                "error": "speech not recognized",
                "troubleshooting": [
                    "Ensure your microphone is working and not muted",
                    "Speak clearly and at a normal volume",
                    "Reduce background noise",
                    "Try recording in a quieter environment",
                    "Check if the audio file was uploaded correctly"
                ]
            }), 400

        sql = generate_sql(text)
        print("sql:", sql)
        column_names, rows = execute_query(sql)

        return jsonify({'text': text, 'sql': sql, 'columns': column_names, 'rows': rows })
    except Exception as e:
        print(f"Error in submit: {e}")
        return jsonify({"error": str(e)}), 500

# New endpoint: transcribe audio and return text only (no SQL execution)
@app.route("/transcribe", methods=['POST'])
def transcribe():
    try:
        print("audio submitted for transcription")
        file = request.files.get("audio")
        if not file:
            return jsonify({"error": "missing file 'audio'"}), 400

        filename = secure_filename(file.filename)

        uploads_dir = os.path.join(pathlib.Path().absolute(), 'uploads')
        os.makedirs(uploads_dir, exist_ok=True)
        audio_path = os.path.join(uploads_dir, filename)
        file.save(audio_path)

        text = get_voice_input(audio_path)
        print("Transcribed:", text)
        try:
            os.remove(audio_path)
        except Exception:
            pass

        if not text:
            return jsonify({
                "error": "speech not recognized",
                "troubleshooting": [
                    "Ensure your microphone is working and not muted",
                    "Speak clearly and at a normal volume",
                    "Reduce background noise",
                    "Try recording in a quieter environment",
                    "Check if the audio file was uploaded correctly"
                ]
            }), 400

        return jsonify({'text': text})
    except Exception as e:
        print(f"Error in transcribe: {e}")
        return jsonify({"error": str(e)}), 500

# Test endpoint for debugging audio issues
@app.route("/test_audio", methods=['POST'])
def test_audio():
    try:
        print("=== AUDIO TEST MODE ===")
        file = request.files.get("audio")
        if not file:
            return jsonify({"error": "missing file 'audio'"}), 400

        filename = secure_filename(file.filename)
        print(f"Received file: {filename}")
        print(f"File content type: {file.content_type}")
        print(f"File size: {len(file.read())} bytes")
        file.seek(0)  # Reset file pointer

        uploads_dir = os.path.join(pathlib.Path().absolute(), 'uploads')
        os.makedirs(uploads_dir, exist_ok=True)
        audio_path = os.path.join(uploads_dir, filename)
        file.save(audio_path)

        print(f"File saved to: {audio_path}")
        print(f"File exists: {os.path.exists(audio_path)}")
        print(f"File size on disk: {os.path.getsize(audio_path)} bytes")

        # Test audio processing without speech recognition
        try:
            import wave
            with wave.open(audio_path, 'rb') as wav_file:
                print(f"Audio format: {wav_file.getnchannels()} channels, {wav_file.getsampwidth()} bytes per sample, {wav_file.getframerate()} Hz")
                print(f"Audio frames: {wav_file.getnframes()}")
        except Exception as e:
            print(f"Could not read as WAV: {e}")

        # Try speech recognition
        text = get_voice_input(audio_path)
        
        # Clean up
        try:
            os.remove(audio_path)
        except Exception:
            pass

        if text:
            return jsonify({
                'success': True,
                'text': text,
                'message': 'Audio processed successfully'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Speech recognition failed',
                'message': 'Check the backend logs for detailed error information'
            }), 400

    except Exception as e:
        print(f"Error in test_audio: {e}")
        return jsonify({"error": str(e)}), 500

# New endpoint: accept text directly, generate SQL and return results
@app.route("/submit_text", methods=['POST'])
def submit_text():
    try:
        data = request.get_json(silent=True) or {}
        text = (data.get("text") or "").strip()
        if not text:
            return jsonify({"error": "missing field 'text'"}), 400

        sql = generate_sql(text)
        print("sql:", sql)
        column_names, rows = execute_query(sql)

        return jsonify({'text': text, 'sql': sql, 'columns': column_names, 'rows': rows })
    except Exception as e:
        print(f"Error in submit_text: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)