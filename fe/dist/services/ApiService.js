/**
 * API Service
 * Handles all API communication with the backend
 */

class ApiService {
  constructor() {
    this.baseUrl = '/api';
    this.timeout = 30000; // 30 seconds
  }

  /**
   * Submit text for processing
   */
  async submitText(text) {
    try {
      console.log('📤 Sending text to /api/submit_text...');
      
      const response = await this.fetchWithTimeout(`${this.baseUrl}/submit_text`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ text: text })
      });
      
      console.log('📡 Response received:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Text submission successful:', data);
      
      return data;
      
    } catch (error) {
      console.error('❌ Text submission error:', error);
      throw this.handleApiError(error, 'Error submitting text');
    }
  }

  /**
   * Submit voice audio for processing
   */
  async submitVoice(audioBlob) {
    try {
      console.log('📤 Sending voice to /api/submit...');
      
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      
      const response = await this.fetchWithTimeout(`${this.baseUrl}/submit`, {
        method: 'POST',
        body: formData
      });
      
      console.log('📡 Response received:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Voice submission successful:', data);
      
      return data;
      
    } catch (error) {
      console.error('❌ Voice submission error:', error);
      throw this.handleApiError(error, 'Error submitting voice');
    }
  }

  /**
   * Transcribe audio to text
   */
  async transcribeAudio(audioBlob) {
    try {
      console.log('📤 Sending audio for transcription...');
      
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      
      const response = await this.fetchWithTimeout(`${this.baseUrl}/transcribe`, {
        method: 'POST',
        body: formData
      });
      
      console.log('📡 Response received:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Transcription successful:', data);
      
      return data;
      
    } catch (error) {
      console.error('❌ Transcription error:', error);
      throw this.handleApiError(error, 'Error transcribing audio');
    }
  }

  /**
   * Test audio endpoint
   */
  async testAudio() {
    try {
      console.log('📤 Testing audio endpoint...');
      
      const response = await this.fetchWithTimeout(`${this.baseUrl}/test_audio`, {
        method: 'GET'
      });
      
      console.log('📡 Response received:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Audio test successful:', data);
      
      return data;
      
    } catch (error) {
      console.error('❌ Audio test error:', error);
      throw this.handleApiError(error, 'Error testing audio');
    }
  }

  /**
   * Check backend health
   */
  async checkHealth() {
    try {
      console.log('📤 Checking backend health...');
      
      const response = await this.fetchWithTimeout(`${this.baseUrl}/health`, {
        method: 'GET'
      });
      
      console.log('📡 Response received:', response.status, response.statusText);
      
      if (!response.ok) {
        throw new Error(`Health check failed: HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Health check successful:', data);
      
      return data;
      
    } catch (error) {
      console.error('❌ Health check error:', error);
      throw this.handleApiError(error, 'Error checking backend health');
    }
  }

  /**
   * Fetch with timeout
   */
  async fetchWithTimeout(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      return response;
      
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.timeout}ms`);
      }
      
      throw error;
    }
  }

  /**
   * Handle API errors
   */
  handleApiError(error, defaultMessage) {
    console.error('API Error:', error);
    
    // Network errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      return new Error('Cannot connect to server. Please check if the backend is running.');
    }
    
    // Timeout errors
    if (error.message.includes('timeout')) {
      return new Error('Request timed out. Please try again.');
    }
    
    // HTTP errors
    if (error.message.includes('HTTP')) {
      return new Error(`Server error: ${error.message}`);
    }
    
    // Other errors
    return new Error(error.message || defaultMessage);
  }

  /**
   * Set base URL
   */
  setBaseUrl(url) {
    this.baseUrl = url;
  }

  /**
   * Set timeout
   */
  setTimeout(timeout) {
    this.timeout = timeout;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ApiService;
}
