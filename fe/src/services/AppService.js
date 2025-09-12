/**
 * Main Application Service
 * Manages the overall application state and coordinates between components
 */

class AppService {
  constructor() {
    this.overlay = null;
    this.conversationContent = null;
    this.resultsSection = null;
    this.resultsTable = null;
    this.editTranscript = null;
    
    this.hideTimer = null;
    this.conversationHistory = [];
    this.currentTranscript = '';
    
    this.isInitialized = false;
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      console.log('🚀 Initializing Star Trek Voice-to-SQL Application...');
      
      // Get DOM elements
      this.overlay = document.getElementById('transcript-overlay');
      this.conversationContent = document.getElementById('conversation-content');
      this.resultsSection = document.getElementById('results-section');
      this.resultsTable = document.getElementById('results-table');
      this.editTranscript = document.getElementById('edit-transcript');
      
      // Validate required elements
      if (!this.overlay || !this.conversationContent || !this.resultsSection) {
        throw new Error('Required DOM elements not found');
      }
      
      // Initialize services
      this.voiceService = new VoiceService();
      this.apiService = new ApiService();
      this.uiService = new UIService();
      this.dataService = new DataService();
      
      // Setup voice service callback
      this.voiceService.setTranscriptionCompleteCallback((transcription) => {
        this.handleVoiceTranscriptionComplete(transcription);
      });
      
      // Setup event listeners
      this.setupEventListeners();
      
      // Setup custom button
      this.setupCustomAskButton();
      
      // Setup Angular listener
      this.setupAngularListener();
      
      this.isInitialized = true;
      console.log('✅ Application initialized successfully');
      
    } catch (error) {
      console.error('❌ Failed to initialize application:', error);
      throw error;
    }
  }

  /**
   * Setup event listeners for all interactive elements
   */
  setupEventListeners() {
    // Close button
    const btnClose = document.getElementById('btn-close');
    if (btnClose) {
      btnClose.addEventListener('click', () => this.closeOverlay());
    }

    // Submit button
    const btnSubmit = document.getElementById('btn-submit');
    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => this.handleTextSubmit());
    }

    // Voice button
    const btnVoice = document.getElementById('btn-voice');
    if (btnVoice) {
      btnVoice.addEventListener('click', () => this.handleVoiceToggle());
    }

    // Submit voice button
    const btnSubmitVoice = document.getElementById('btn-submit-voice');
    if (btnSubmitVoice) {
      btnSubmitVoice.addEventListener('click', () => this.handleVoiceSubmit());
    }


    // Test buttons
    this.setupTestButtons();

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

    // Intercept fetch requests
    this.setupFetchInterceptor();
  }

  /**
   * Setup test buttons
   */
  setupTestButtons() {
    const btnTestResults = document.getElementById('btn-test-results');
    const btnTestCommunication = document.getElementById('btn-test-communication');
    const btnTestText = document.getElementById('btn-test-text');
    const btnTestAudio = document.getElementById('btn-test-audio');

    if (btnTestResults) {
      btnTestResults.addEventListener('click', () => this.testResults());
    }

    if (btnTestCommunication) {
      btnTestCommunication.addEventListener('click', () => this.testCommunication());
    }

    if (btnTestText) {
      btnTestText.addEventListener('click', () => this.testTextInput());
    }

    if (btnTestAudio) {
      btnTestAudio.addEventListener('click', () => this.testAudio());
    }
  }

  /**
   * Setup custom Ask The Computer button
   */
  setupCustomAskButton() {
    const customButton = document.getElementById('btn-ask-computer');
    if (customButton) {
      customButton.addEventListener('click', () => {
        console.log('🖥️ Custom Ask The Computer button clicked');
        this.showOverlay();
        this.editTranscript.value = '';
        this.editTranscript.focus();
        
        // Hide the custom button temporarily
        customButton.style.display = 'none';
        
        // Show it again when overlay is closed
        const checkOverlayClosed = setInterval(() => {
          if (this.overlay.style.display === 'none') {
            customButton.style.display = 'block';
            clearInterval(checkOverlayClosed);
          }
        }, 100);
      });
      console.log('✅ Custom Ask The Computer button setup complete');
    }
  }

  /**
   * Setup Angular listener for communication
   */
  setupAngularListener() {
    console.log('🎯 Setting up Angular listener for main UI updates...');
    this.updateCommunicationStatus('🔄 Connecting to Angular...', 'connecting');
    
    // Wait for Angular app to be ready
    const waitForAngular = setInterval(() => {
      if (window.angularApp) {
        clearInterval(waitForAngular);
        console.log('✅ Angular app detected, setting up listener...');
        this.updateCommunicationStatus('✅ Connected to Angular!', 'connected');
        
        // Add listener for overlay updates
        window.angularApp.addListener((data) => {
          console.log('🎯 Angular received new data from overlay:', data);
          this.updateCommunicationStatus('📡 Data sent to Angular!', 'sending');
          this.updateMainAngularTable(data);
          
          // Reset status after a delay
          setTimeout(() => {
            this.updateCommunicationStatus('✅ Connected to Angular!', 'connected');
          }, 2000);
        });
        
        console.log('✅ Angular listener setup complete!');
      }
    }, 100);
    
    // Also listen for custom events as backup
    document.addEventListener('chatgptResultsReceived', (event) => {
      console.log('📡 Received chatgptResultsReceived event:', event.detail);
      this.updateCommunicationStatus('📡 Event received!', 'event');
      this.updateMainAngularTable(event.detail);
      
      // Reset status after a delay
      setTimeout(() => {
        this.updateCommunicationStatus('✅ Connected to Angular!', 'connected');
      }, 2000);
    });
  }

  /**
   * Setup fetch interceptor for API responses
   */
  setupFetchInterceptor() {
    if (window.fetch) {
      const originalFetch = window.fetch.bind(window);
      window.fetch = (input, init) => {
        const url = (typeof input === 'string' ? input : (input && input.url) || '') || '';
        const isApi = url.includes('/api/');
        return originalFetch(input, init).then(res => {
          if (isApi) { 
            this.maybeShowFromResponse(res); 
          }
          return res;
        });
      };
    }
  }

  /**
   * Handle keyboard shortcuts
   */
  handleKeyboardShortcuts(e) {
    // Keyboard shortcuts can be added here if needed
  }

  /**
   * Show the overlay
   */
  showOverlay() {
    if (this.overlay) {
      this.overlay.style.display = 'block';
    }
  }

  /**
   * Close the overlay
   */
  closeOverlay() {
    console.log('🔴 Close button clicked');
    if (this.overlay) {
      this.overlay.style.display = 'none';
    }
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
    }
    
    // Show the custom Ask The Computer button again
    const customButton = document.getElementById('btn-ask-computer');
    if (customButton) {
      customButton.style.display = 'block';
    }
  }

  /**
   * Handle text submission
   */
  async handleTextSubmit() {
    console.log('📝 Submit button clicked');
    
    const editedText = this.editTranscript.value.trim();
    console.log('📝 Text to submit:', editedText);
    
    if (!editedText) {
      alert('Please enter a question first.');
      return;
    }
    
    try {
      // Show loading state
      const btnSubmit = document.getElementById('btn-submit');
      if (btnSubmit) {
        btnSubmit.textContent = 'Processing...';
        btnSubmit.disabled = true;
        btnSubmit.style.background = 'var(--primary-color)';
      }
      
      console.log('📤 Sending text to /api/submit_text...');
      
      const data = await this.apiService.submitText(editedText);
      console.log('✅ Text submission successful:', data);
      
      // Add the edited question and response to conversation
      this.addToConversation(editedText, data);
      
      // Show the custom Ask The Computer button again after submission
      const customButton = document.getElementById('btn-ask-computer');
      if (customButton) {
        customButton.style.display = 'block';
      }
      
      console.log('🎯 Question submitted and processed successfully');
      
    } catch (err) {
      console.error('❌ Text submission error:', err);
      this.showError('Error submitting question', err);
    } finally {
      // Restore button state
      const btnSubmit = document.getElementById('btn-submit');
      if (btnSubmit) {
        btnSubmit.textContent = '🚀 Send Request';
        btnSubmit.disabled = false;
        btnSubmit.style.background = 'var(--success-color)';
      }
    }
  }

  /**
   * Handle voice toggle
   */
  handleVoiceToggle() {
    console.log('🎤 Voice button clicked, isRecording:', this.voiceService.isRecording);
    if (!this.voiceService.isRecording) {
      this.voiceService.startRecording();
    } else {
      this.voiceService.stopRecording();
    }
  }

  /**
   * Handle voice submission
   */
  handleVoiceSubmit() {
    if (this.voiceService.isRecording && this.voiceService.mediaRecorder) {
      console.log('🎤 Manually stopping recording for submission...');
      
      // Show processing state
      const btnSubmitVoice = document.getElementById('btn-submit-voice');
      if (btnSubmitVoice) {
        btnSubmitVoice.textContent = 'Processing...';
        btnSubmitVoice.style.background = 'var(--primary-color)';
        btnSubmitVoice.disabled = true;
      }
      
      this.voiceService.stopRecording();
    } else {
      console.log('⚠️ No active recording to submit');
    }
  }

  /**
   * Handle voice transcription completion
   */
  handleVoiceTranscriptionComplete(transcription) {
    console.log('🎤 Voice transcription completed:', transcription);
    
    if (transcription && transcription.trim()) {
      // Set the transcribed text in the input field
      this.setTextInput(transcription);
      this.focusTextInput();
      
      // Show the overlay if it's not already visible
      this.showOverlay();
    }
  }

  /**
   * Set text input value
   */
  setTextInput(value) {
    if (this.editTranscript) {
      this.editTranscript.value = value;
      console.log('📝 Text input set to:', value);
    } else {
      console.error('❌ editTranscript element not found');
    }
  }

  /**
   * Focus on text input
   */
  focusTextInput() {
    if (this.editTranscript) {
      this.editTranscript.focus();
      this.editTranscript.select();
      console.log('🎯 Text input focused and selected');
    } else {
      console.error('❌ editTranscript element not found');
    }
  }


  /**
   * Add conversation item
   */
  addToConversation(question, responseData = null) {
    const timestamp = new Date().toLocaleTimeString();
    
    // Add question
    const questionDiv = document.createElement('div');
    questionDiv.className = 'conversation-item';
    questionDiv.innerHTML = `
      <div class="conversation-question">🗣️ ${timestamp} - You asked:</div>
      <div class="conversation-content">${this.escapeHtml(question)}</div>
    `;
    
    // Add response if available
    if (responseData) {
      if (responseData.sql) {
        questionDiv.innerHTML += `
          <div class="conversation-sql">🤖 SQL Generated:</div>
          <div class="conversation-content compact-results">${this.escapeHtml(responseData.sql)}</div>
        `;
      }
      
      if (responseData.columns && responseData.rows) {
        questionDiv.innerHTML += `
          <div class="conversation-results">📊 Results (${responseData.rows.length} rows):</div>
          <div class="conversation-content compact-results">
            ${this.formatCompactResults(responseData)}
          </div>
        `;
        
        // Also display in the results table
        this.displayResultsTable(responseData);
        
        // Send data to main Angular app
        this.sendDataToAngular(question, responseData);
        
        // Show results in left panel and hide welcome message
        const leftWelcome = document.getElementById('left-welcome');
        if (leftWelcome) {
          leftWelcome.style.display = 'none';
        }
      }
    }
    
    // Add to conversation
    this.conversationHistory.push({ question, responseData, timestamp });
    this.conversationContent.appendChild(questionDiv);
    
    // Scroll to bottom
    this.conversationContent.scrollTop = this.conversationContent.scrollHeight;
    
    // Keep overlay open longer for conversations
    if (this.hideTimer) clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => { 
      this.closeOverlay(); 
    }, 60000); // 1 minute
  }

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Format compact results for display
   */
  formatCompactResults(responseData) {
    let html = '';
    
    // Show column headers
    html += responseData.columns.join(' | ') + '\n';
    html += '-'.repeat(responseData.columns.join(' | ').length) + '\n';
    
    // Show first few rows
    const maxRows = Math.min(responseData.rows.length, 8);
    for (let i = 0; i < maxRows; i++) {
      html += responseData.rows[i].join(' | ') + '\n';
    }
    
    if (responseData.rows.length > maxRows) {
      html += `... and ${responseData.rows.length - maxRows} more rows\n`;
    }
    
    return html;
  }

  /**
   * Display results in table format
   */
  displayResultsTable(responseData) {
    if (!responseData.columns || !responseData.rows) return;
    
    // Show the results section
    this.resultsSection.style.display = 'block';
    this.resultsSection.style.visibility = 'visible';
    this.resultsSection.classList.remove('hidden');
    
    // Hide the welcome message
    const leftWelcome = document.getElementById('left-welcome');
    if (leftWelcome) {
      leftWelcome.style.display = 'none';
    }
    
    // Create comprehensive results display
    let resultsHTML = '';
    
    // Question section
    if (responseData.question) {
      resultsHTML += `
        <div class="question-section">
          <h3 class="question-title">❓ Question Asked</h3>
          <p class="question-text">${this.escapeHtml(responseData.question)}</p>
        </div>
      `;
    }
    
    // SQL section
    if (responseData.sql) {
      resultsHTML += `
        <div class="sql-section">
          <h3 class="sql-title">🤖 SQL Generated</h3>
          <div class="sql-code">${this.escapeHtml(responseData.sql)}</div>
        </div>
      `;
    }
    
    // Results table section
    resultsHTML += `
      <div class="results-table-container">
        <h3 class="results-table-title">
          📊 Results (${responseData.rows.length} row${responseData.rows.length !== 1 ? 's' : ''})
        </h3>
        <div style="overflow-x:auto;">
          <table class="results-table">
    `;
    
    // Header row
    resultsHTML += '<thead><tr>';
    responseData.columns.forEach(col => {
      resultsHTML += `<th>${this.escapeHtml(col)}</th>`;
    });
    resultsHTML += '</tr></thead>';
    
    // Data rows
    resultsHTML += '<tbody>';
    responseData.rows.forEach((row, index) => {
      resultsHTML += '<tr>';
      row.forEach(cell => {
        resultsHTML += `<td>${this.escapeHtml(cell)}</td>`;
      });
      resultsHTML += '</tr>';
    });
    resultsHTML += '</tbody></table>';
    
    // Add row count info
    resultsHTML += `<div class="results-table-info">Showing ${responseData.rows.length} row${responseData.rows.length !== 1 ? 's' : ''}</div>`;
    resultsHTML += '</div>';
    
    // Update the results table with comprehensive content
    this.resultsTable.innerHTML = resultsHTML;
  }

  /**
   * Send data to Angular app
   */
  sendDataToAngular(question, responseData) {
    try {
      // Method 1: Custom event
      const event = new CustomEvent('chatgptResultsReceived', {
        detail: {
          question: question,
          sql: responseData.sql,
          columns: responseData.columns,
          rows: responseData.rows,
          timestamp: new Date().toISOString(),
          totalRows: responseData.rows.length
        }
      });
      document.dispatchEvent(event);
      console.log('✅ Event dispatched to Angular:', event.detail);
      
      // Method 2: Global variable (fallback)
      window.lastChatGPTResults = {
        question: question,
        sql: responseData.sql,
        columns: responseData.columns,
        rows: responseData.rows,
        timestamp: new Date().toISOString(),
        totalRows: responseData.rows.length
      };
      console.log('✅ Data stored in window.lastChatGPTResults');
      
      // Method 3: Try to call Angular function if it exists
      if (window.angularApp && typeof window.angularApp.updateResults === 'function') {
        window.angularApp.updateResults(responseData);
        console.log('✅ Called Angular function directly');
      }
      
    } catch (error) {
      console.error('❌ Error sending data to Angular:', error);
    }
  }

  /**
   * Update communication status
   */
  updateCommunicationStatus(text, type) {
    const statusElement = document.getElementById('status-text');
    const statusContainer = document.getElementById('communication-status');
    
    if (statusElement && statusContainer) {
      statusElement.textContent = text;
      
      // Update colors based on status type
      switch (type) {
        case 'connecting':
          statusContainer.style.background = 'rgba(255, 193, 7, 0.2)';
          statusContainer.style.border = '1px solid rgba(255, 193, 7, 0.5)';
          break;
        case 'connected':
          statusContainer.style.background = 'rgba(76, 175, 80, 0.2)';
          statusContainer.style.border = '1px solid rgba(76, 175, 80, 0.5)';
          break;
        case 'sending':
          statusContainer.style.background = 'rgba(33, 150, 243, 0.2)';
          statusContainer.style.border = '1px solid rgba(33, 150, 243, 0.5)';
          break;
        case 'event':
          statusContainer.style.background = 'rgba(156, 39, 176, 0.2)';
          statusContainer.style.border = '1px solid rgba(156, 39, 176, 0.5)';
          break;
        default:
          statusContainer.style.background = 'rgba(255, 255, 255, 0.1)';
          statusContainer.style.border = 'none';
      }
    }
  }

  /**
   * Update main Angular table
   */
  updateMainAngularTable(data) {
    console.log('🔄 Updating main Angular table with:', data);
    
    try {
      // Method 1: Try to find and update existing table
      const tables = document.querySelectorAll('table');
      let tableUpdated = false;
      
      tables.forEach((table, index) => {
        if (table.rows.length > 1) { // Has data rows
          console.log(`📊 Found table ${index} with ${table.rows.length} rows`);
          
          // Clear existing data rows (keep header)
          while (table.rows.length > 1) {
            table.deleteRow(1);
          }
          
          // Add new data rows
          if (data.rows && data.rows.length > 0) {
            data.rows.forEach((row, rowIndex) => {
              const newRow = table.insertRow();
              row.forEach((cellData, cellIndex) => {
                const cell = newRow.insertCell();
                cell.textContent = cellData;
                cell.style.padding = '8px';
                cell.style.border = '1px solid #ddd';
              });
            });
            
            tableUpdated = true;
            console.log(`✅ Updated table ${index} with ${data.rows.length} rows`);
          }
        }
      });
      
      // Method 2: If no existing table found, create a new one
      if (!tableUpdated) {
        console.log('📊 No existing table found, creating new one...');
        this.createNewAngularTable(data);
      }
      
    } catch (error) {
      console.error('❌ Error updating main Angular table:', error);
    }
  }

  /**
   * Create new Angular table
   */
  createNewAngularTable(data) {
    try {
      // Look for a good place to insert the table
      const appRoot = document.querySelector('[ng-version]') || 
                     document.querySelector('app-root') || 
                     document.querySelector('#root') ||
                     document.body;
      
      if (appRoot) {
        const tableContainer = document.createElement('div');
        tableContainer.style.cssText = `
          margin: 20px;
          padding: 20px;
          border: 2px solid var(--primary-color);
          border-radius: var(--border-radius-small);
          background: #fff;
          box-shadow: var(--shadow-small);
        `;
        
        const title = document.createElement('h3');
        title.textContent = '📊 ChatGPT Results Table';
        title.style.cssText = 'color: var(--primary-color); margin-bottom: 15px;';
        
        const table = document.createElement('table');
        table.className = 'results-table';
        
        // Create header
        if (data.columns && data.columns.length > 0) {
          const headerRow = table.insertRow();
          data.columns.forEach(column => {
            const headerCell = headerRow.insertCell();
            headerCell.textContent = column;
            headerCell.style.cssText = `
              background: var(--primary-color);
              color: white;
              padding: 12px 8px;
              font-weight: bold;
              border: 1px solid #ddd;
              text-align: center;
            `;
          });
        }
        
        // Create data rows
        if (data.rows && data.rows.length > 0) {
          data.rows.forEach((row, index) => {
            const dataRow = table.insertRow();
            row.forEach(cellData => {
              const cell = dataRow.insertCell();
              cell.textContent = cellData;
              cell.style.cssText = `
                padding: 8px;
                border: 1px solid #ddd;
                text-align: center;
                background: ${index % 2 === 0 ? '#f9f9f9' : 'white'};
              `;
            });
          });
        }
        
        tableContainer.appendChild(title);
        tableContainer.appendChild(table);
        
        // Add question info
        if (data.question) {
          const questionDiv = document.createElement('div');
          questionDiv.style.cssText = 'margin-top: 15px; padding: 10px; background: #f0f0f0; border-radius: 4px;';
          questionDiv.innerHTML = `<strong>Question:</strong> ${this.escapeHtml(data.question)}`;
          tableContainer.appendChild(questionDiv);
        }
        
        // Add SQL info
        if (data.sql) {
          const sqlDiv = document.createElement('div');
          sqlDiv.style.cssText = 'margin-top: 10px; padding: 10px; background: #e3f2fd; border-radius: 4px; font-family: monospace; font-size: 12px;';
          sqlDiv.innerHTML = `<strong>SQL:</strong> ${this.escapeHtml(data.sql)}`;
          tableContainer.appendChild(sqlDiv);
        }
        
        appRoot.appendChild(tableContainer);
        console.log('✅ Created new table in main Angular app');
      }
    } catch (error) {
      console.error('❌ Error creating new table:', error);
    }
  }


  /**
   * Maybe show from response (for fetch interceptor)
   */
  async maybeShowFromResponse(res) {
    try {
      const clone = res.clone();
      const ct = clone.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return;
      const data = await clone.json();
      if (data && typeof data.text === 'string' && data.text.trim()) {
        this.showTranscript(data.text.trim(), data);
      }
    } catch (e) { /* ignore */ }
  }

  /**
   * Show transcript
   */
  showTranscript(text, responseData = null) {
    if (!text) return;
    
    // If this is a new question (not a response), populate the edit field
    if (!responseData) {
      this.currentTranscript = text;
      this.editTranscript.value = text;
      this.editTranscript.focus();
      this.editTranscript.select(); // Select all text for easy editing
    } else {
      // This is a response, add to conversation
      this.addToConversation(text, responseData);
    }
    
    this.overlay.style.display = 'block';
  }

  /**
   * Show error message
   */
  showError(message, error) {
    let errorMessage = message;
    if (error.message.includes('Failed to fetch')) {
      errorMessage = 'Cannot connect to server. Please check if the backend is running.';
    } else if (error.message.includes('HTTP')) {
      errorMessage = `Server error: ${error.message}`;
    } else {
      errorMessage = error.message || 'Unknown error occurred';
    }
    
    alert(errorMessage);
  }

  /**
   * Test functions
   */
  testResults() {
    console.log('🧪 Testing results display...');
    const testData = {
      question: 'What are the test items and their values?',
      sql: 'SELECT * FROM test_table WHERE value > 50',
      columns: ['ID', 'Name', 'Value'],
      rows: [
        ['1', 'Test Item 1', '100'],
        ['2', 'Test Item 2', '200'],
        ['3', 'Test Item 3', '300']
      ]
    };
    
    this.displayResultsTable(testData);
    this.resultsSection.style.display = 'block';
    
    // Hide welcome message and show results
    const leftWelcome = document.getElementById('left-welcome');
    if (leftWelcome) {
      leftWelcome.style.display = 'none';
    }
    
    console.log('✅ Test results displayed');
  }

  testCommunication() {
    console.log('🧪 Testing communication with Angular...');
    const testData = {
      question: 'Test the communication system between overlay and main app',
      sql: 'SELECT status, message, timestamp FROM communication_test WHERE status = "✅"',
      columns: ['Status', 'Message', 'Timestamp'],
      rows: [
        ['✅', 'Overlay working', new Date().toLocaleTimeString()],
        ['✅', 'Bridge active', new Date().toLocaleTimeString()],
        ['✅', 'Angular listener ready', new Date().toLocaleTimeString()]
      ]
    };
    
    // Test all communication methods
    this.sendDataToAngular('Test Communication', testData);
    
    
    // Test left panel results display
    this.displayResultsTable(testData);
    this.resultsSection.style.display = 'block';
    
    // Hide welcome message
    const leftWelcome = document.getElementById('left-welcome');
    if (leftWelcome) {
      leftWelcome.style.display = 'none';
    }
    
    console.log('✅ Communication test completed');
  }

  testTextInput() {
    console.log('🧪 Testing text input functionality...');
    
    const currentText = this.editTranscript.value;
    console.log('📝 Current text in input:', currentText);
    
    if (currentText.trim()) {
      console.log('✅ Text input is working - text found:', currentText);
      alert(`Text input test: "${currentText}"\n\nText input is working correctly!`);
    } else {
      console.log('⚠️ No text in input field');
      alert('Text input test: No text found\n\nPlease type something in the text area first.');
    }
  }

  async testAudio() {
    console.log('🎤 Testing audio functionality...');
    
    try {
      // Test microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('✅ Microphone access granted');
      
      // Stop the stream immediately
      stream.getTracks().forEach(track => track.stop());
      
      // Test backend connectivity
      const testResponse = await fetch('/api/health');
      if (testResponse.ok) {
        console.log('✅ Backend is accessible');
        
        // Show success message
        alert('🎤 Audio Test Results:\n\n✅ Microphone access: Working\n✅ Backend connection: Working\n\nYour audio setup is ready for speech recognition!');
      } else {
        throw new Error('Backend not responding');
      }
      
    } catch (err) {
      console.error('❌ Audio test failed:', err);
      
      let errorMessage = 'Audio test failed';
      if (err.name === 'NotAllowedError') {
        errorMessage = '❌ Microphone access denied\n\nPlease allow microphone access in your browser and try again.';
      } else if (err.name === 'NotFoundError') {
        errorMessage = '❌ No microphone found\n\nPlease connect a microphone and try again.';
      } else if (err.message.includes('Backend not responding')) {
        errorMessage = '❌ Backend connection failed\n\nPlease check if the backend service is running.';
      } else {
        errorMessage = `❌ Audio test error: ${err.message}`;
      }
      
      alert(errorMessage);
    }
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppService;
}
