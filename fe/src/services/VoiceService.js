/**
 * Voice Service
 * Handles voice recording, transcription, and audio processing
 */

class VoiceService {
  constructor() {
    this.isRecording = false;
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.stream = null;
    this.onTranscriptionComplete = null;
  }

  /**
   * Start voice recording
   */
  async startRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Voice recording not supported in this browser');
      return;
    }
    
    // Get supported MIME types for better audio quality
    const mimeTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/wav',
      'audio/ogg;codecs=opus',
      'audio/ogg'
    ];
    
    let selectedMimeType = null;
    for (const mimeType of mimeTypes) {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        selectedMimeType = mimeType;
        break;
      }
    }
    
    if (!selectedMimeType) {
      alert('No supported audio format found in this browser');
      return;
    }
    
    console.log('🎤 Using audio format:', selectedMimeType);
    
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      this.stream = audioStream;
      this.mediaRecorder = new MediaRecorder(audioStream, { mimeType: selectedMimeType });
      this.audioChunks = [];
      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };
      
      this.mediaRecorder.onstop = async () => {
        console.log('🎤 MediaRecorder stopped, processing audio...');
        if (this.audioChunks.length > 0) {
          // Create blob with the correct MIME type from MediaRecorder
          const audioBlob = new Blob(this.audioChunks, { type: this.mediaRecorder.mimeType });
          console.log('🎤 Audio recorded, MIME type:', this.mediaRecorder.mimeType, 'size:', audioBlob.size);
          
          try {
            // Show processing status
            this.updateStatus('🔄 Processing audio...');
            
            const transcription = await this.transcribeVoice(audioBlob);
            console.log('✅ Audio transcription completed');
            
            // Show success status
            this.updateStatus('✅ Audio processed!');
            setTimeout(() => {
              this.updateStatus('✅ Connected to Angular!');
            }, 2000);
            
            // Call the transcription complete callback
            if (this.onTranscriptionComplete) {
              this.onTranscriptionComplete(transcription);
            }
            
          } catch (error) {
            console.error('❌ Audio transcription failed:', error);
            this.handleTranscriptionError(error);
          } finally {
            // Clean up audio chunks
            this.audioChunks = [];
            this.resetSubmitVoiceButton();
            this.cleanupStream();
          }
        } else {
          console.log('⚠️ No audio chunks available for transcription');
          this.cleanupStream();
        }
      };
      
      this.mediaRecorder.start();
      this.isRecording = true;
      this.updateVoiceButton('Recording. Press to apply voice to text', '#d32f2f');
      this.showSubmitVoiceButton();
      this.updateStatus('🎤 Recording...');
      
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Error accessing microphone: ' + err.message);
    }
  }

  /**
   * Stop voice recording
   */
  stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      console.log('🎤 Stopping voice recording...');
      this.mediaRecorder.stop();
      this.isRecording = false;
      this.updateVoiceButton('Get Command with Voice', '#2196F3');
      this.hideSubmitVoiceButton();
      this.updateStatus('✅ Connected to Angular!');
      
      // Don't stop the stream here - let the onstop event handle it
      // This ensures the audio gets processed before cleanup
    }
  }

  /**
   * Transcribe voice audio
   */
  async transcribeVoice(audioBlob) {
    try {
      console.log('🎤 Starting transcription for audio blob:', audioBlob.type, 'size:', audioBlob.size);
      
      // Validate audio blob
      if (!audioBlob || audioBlob.size === 0) {
        throw new Error('Invalid audio data - no audio recorded');
      }
      
      // Convert audio to WAV format if it's not already
      let audioToSend = audioBlob;
      let filename = 'recording.wav';
      
      // If the audio is not WAV, we need to convert it
      if (!audioBlob.type.includes('wav')) {
        console.log('🔄 Audio format detected:', audioBlob.type);
        
        // For now, we'll send the original format and let the backend handle conversion
        // This is more reliable than client-side conversion
        filename = `recording.${audioBlob.type.split('/')[1]}`;
        console.log('📁 Using filename:', filename);
      }
      
      const formData = new FormData();
      formData.append('audio', audioToSend, filename);
      
      console.log('📤 Sending audio to transcription API...');
      console.log('📊 FormData contents:', {
        filename: filename,
        type: audioBlob.type,
        size: audioBlob.size
      });
      
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData
      });
      
      console.log('📡 Response received:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Transcription successful:', data.text);
      
      return data.text || '';
      
    } catch (err) {
      console.error('❌ Transcription error:', err);
      throw err;
    }
  }

  /**
   * Update voice button appearance
   */
  updateVoiceButton(text, backgroundColor) {
    const btnVoice = document.getElementById('btn-voice');
    if (btnVoice) {
      btnVoice.textContent = text;
      btnVoice.style.background = backgroundColor;
    }
  }

  /**
   * Show submit voice button
   */
  showSubmitVoiceButton() {
    const btnSubmitVoice = document.getElementById('btn-submit-voice');
    if (btnSubmitVoice) {
      btnSubmitVoice.style.display = 'inline-block';
    }
  }

  /**
   * Hide submit voice button
   */
  hideSubmitVoiceButton() {
    const btnSubmitVoice = document.getElementById('btn-submit-voice');
    if (btnSubmitVoice) {
      btnSubmitVoice.style.display = 'none';
    }
  }

  /**
   * Reset submit voice button
   */
  resetSubmitVoiceButton() {
    const btnSubmitVoice = document.getElementById('btn-submit-voice');
    if (btnSubmitVoice) {
      btnSubmitVoice.textContent = 'Submit Voice Recording';
      btnSubmitVoice.style.background = 'var(--primary-color)';
      btnSubmitVoice.disabled = false;
    }
  }

  /**
   * Update status message
   */
  updateStatus(message) {
    const statusElement = document.getElementById('status-text');
    if (statusElement) {
      statusElement.textContent = message;
    }
  }

  /**
   * Handle transcription error
   */
  handleTranscriptionError(error) {
    // Show error status
    this.updateStatus('❌ Audio processing failed');
    setTimeout(() => {
      this.updateStatus('✅ Connected to Angular!');
    }, 3000);
    
    // More user-friendly error message
    let errorMessage = 'Transcription failed';
    if (error.message.includes('Audio file could not be read')) {
      errorMessage = 'Audio format not supported. Please try recording again.';
    } else if (error.message.includes('Transcription failed')) {
      errorMessage = 'Transcription service unavailable. Please try again later.';
    } else if (error.message.includes('Invalid audio data')) {
      errorMessage = 'No audio was recorded. Please try again.';
    } else {
      errorMessage = error.message || 'Unknown error occurred';
    }
    
    console.error('🚨 User error message:', errorMessage);
    alert(errorMessage);
  }

  /**
   * Cleanup audio stream
   */
  cleanupStream() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
      console.log('🎤 Audio stream cleaned up');
    }
  }

  /**
   * Set transcription complete callback
   */
  setTranscriptionCompleteCallback(callback) {
    this.onTranscriptionComplete = callback;
  }

  /**
   * Check if currently recording
   */
  get isCurrentlyRecording() {
    return this.isRecording;
  }

  /**
   * Get current media recorder
   */
  get currentMediaRecorder() {
    return this.mediaRecorder;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = VoiceService;
}
