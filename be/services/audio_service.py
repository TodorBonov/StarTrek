"""
Audio processing service for voice recognition.
Handles audio file validation, conversion, and speech recognition.
"""

import os
import speech_recognition as sr
from typing import Optional, Tuple
from pathlib import Path

from config import config


class AudioService:
    """Service for handling audio processing and speech recognition."""
    
    def __init__(self):
        """Initialize the audio service."""
        self.recognizer = sr.Recognizer()
        self._configure_recognizer()
        self.audio_conversion_available = self._check_audio_conversion()
    
    def _configure_recognizer(self) -> None:
        """Configure speech recognition parameters."""
        self.recognizer.energy_threshold = config.SPEECH_ENERGY_THRESHOLD
        self.recognizer.dynamic_energy_threshold = config.SPEECH_DYNAMIC_ENERGY
        self.recognizer.pause_threshold = config.SPEECH_PAUSE_THRESHOLD
    
    def _check_audio_conversion(self) -> bool:
        """Check if audio conversion is available."""
        try:
            from pydub import AudioSegment
            print("✅ Audio conversion available with pydub")
            return True
        except ImportError:
            print("Warning: pydub not available. Audio conversion will be limited.")
            print("Install with: pip install pydub")
            return False
    
    def validate_audio_file(self, file_path: str) -> Tuple[bool, str]:
        """
        Validate audio file before processing.
        
        Args:
            file_path: Path to the audio file
            
        Returns:
            Tuple of (is_valid, error_message)
        """
        if not os.path.exists(file_path):
            return False, "Audio file does not exist"
        
        file_size = os.path.getsize(file_path)
        if file_size < 1000:  # Less than 1KB
            return False, "Audio file is too small - likely corrupted or empty"
        
        file_ext = os.path.splitext(file_path)[1].lower()
        if file_ext not in config.SUPPORTED_AUDIO_FORMATS and not file_ext == '.wav':
            return False, f"Unsupported audio format: {file_ext}"
        
        return True, ""
    
    def convert_audio_to_wav(self, input_path: str, output_path: str) -> bool:
        """
        Convert various audio formats to WAV format.
        
        Args:
            input_path: Path to input audio file
            output_path: Path to output WAV file
            
        Returns:
            True if conversion successful, False otherwise
        """
        if not self.audio_conversion_available:
            print("❌ Audio conversion not available")
            return False
        
        try:
            from pydub import AudioSegment
            
            file_ext = os.path.splitext(input_path)[1].lower()
            print(f"🔄 Converting {file_ext} to WAV...")
            
            if file_ext in config.SUPPORTED_AUDIO_FORMATS:
                print(f"✅ Format {file_ext} is supported for conversion")
                
                # Handle WebM/Opus files specially
                if file_ext in ['.webm', '.opus', '.webmcodecsopus']:
                    print(f"🎵 Processing WebM/Opus audio format...")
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
                return False
                
        except Exception as e:
            print(f"❌ Error converting audio: {e}")
            return False
    
    def perform_speech_recognition(self, audio_path: str) -> Optional[str]:
        """
        Perform speech recognition on audio file.
        
        Args:
            audio_path: Path to the audio file
            
        Returns:
            Recognized text or None if failed
        """
        print(f"=== SPEECH RECOGNITION DEBUG ===")
        print(f"Processing audio file: {audio_path}")
        
        # Validate file first
        is_valid, error_msg = self.validate_audio_file(audio_path)
        if not is_valid:
            print(f"❌ Audio file validation failed: {error_msg}")
            return None
        
        # Try direct recognition first
        try:
            with sr.AudioFile(audio_path) as source:
                print("✅ Audio file opened successfully")
                print(f"Audio source duration: {source.DURATION} seconds")
                print(f"Audio source sample rate: {source.SAMPLE_RATE} Hz")
                
                audio = self.recognizer.record(source)
                print(f"✅ Audio recorded successfully: {len(audio.frame_data)} frames")
                
                try:
                    print("🧠 Attempting Google Speech Recognition...")
                    text = self.recognizer.recognize_google(audio)
                    print(f"✅ Successfully recognized: '{text}'")
                    return text
                except sr.UnknownValueError:
                    print("❌ Google Speech Recognition could not understand the audio")
                except sr.RequestError as e:
                    print(f"❌ Google Speech Recognition service error: {e}")
                    
        except Exception as e:
            print(f"❌ Error reading audio file directly: {e}")
            
            # Try audio conversion if direct reading fails
            if self.audio_conversion_available:
                return self._try_audio_conversion(audio_path)
        
        print("❌ All speech recognition attempts failed")
        return None
    
    def _try_audio_conversion(self, audio_path: str) -> Optional[str]:
        """
        Try speech recognition after audio conversion.
        
        Args:
            audio_path: Path to the audio file
            
        Returns:
            Recognized text or None if failed
        """
        try:
            print("🔄 Attempting audio conversion...")
            temp_wav_path = audio_path + "_converted.wav"
            
            if self.convert_audio_to_wav(audio_path, temp_wav_path):
                print("Audio converted successfully, trying transcription...")
                
                with sr.AudioFile(temp_wav_path) as source:
                    audio = self.recognizer.record(source)
                    try:
                        text = self.recognizer.recognize_google(audio)
                        print(f"Successfully recognized after conversion: '{text}'")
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
                
        except Exception as e:
            print(f"Error during audio conversion: {e}")
        
        return None
    
    def process_voice_input(self, audio_path: str) -> Tuple[Optional[str], Optional[str]]:
        """
        Process voice input and return recognized text.
        
        Args:
            audio_path: Path to the audio file
            
        Returns:
            Tuple of (recognized_text, error_message)
        """
        text = self.perform_speech_recognition(audio_path)
        
        if text:
            return text, None
        else:
            return None, "Speech recognition failed. Please try speaking more clearly or check your microphone."
