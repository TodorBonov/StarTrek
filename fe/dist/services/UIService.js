/**
 * UI Service
 * Handles UI updates, animations, and user interactions
 */

class UIService {
  constructor() {
    this.overlay = null;
    this.resultsSection = null;
    this.conversationContent = null;
  }

  /**
   * Initialize UI service
   */
  init() {
    this.overlay = document.getElementById('transcript-overlay');
    this.resultsSection = document.getElementById('results-section');
    this.conversationContent = document.getElementById('conversation-content');
  }

  /**
   * Show overlay with animation
   */
  showOverlay() {
    if (this.overlay) {
      this.overlay.style.display = 'block';
      this.overlay.style.opacity = '0';
      
      // Animate in
      requestAnimationFrame(() => {
        this.overlay.style.transition = 'opacity 0.3s ease';
        this.overlay.style.opacity = '1';
      });
    }
  }

  /**
   * Hide overlay with animation
   */
  hideOverlay() {
    if (this.overlay) {
      this.overlay.style.transition = 'opacity 0.3s ease';
      this.overlay.style.opacity = '0';
      
      setTimeout(() => {
        this.overlay.style.display = 'none';
        this.overlay.style.opacity = '1';
      }, 300);
    }
  }


  /**
   * Show results section
   */
  showResultsSection() {
    if (this.resultsSection) {
      this.resultsSection.style.display = 'block';
      
      // Hide welcome message
      const leftWelcome = document.getElementById('left-welcome');
      if (leftWelcome) {
        leftWelcome.style.display = 'none';
      }
    }
  }

  /**
   * Hide results section
   */
  hideResultsSection() {
    if (this.resultsSection) {
      this.resultsSection.style.display = 'none';
      
      // Show welcome message
      const leftWelcome = document.getElementById('left-welcome');
      if (leftWelcome) {
        leftWelcome.style.display = 'block';
      }
    }
  }

  /**
   * Update button state
   */
  updateButtonState(buttonId, text, backgroundColor, disabled = false) {
    const button = document.getElementById(buttonId);
    if (button) {
      button.textContent = text;
      button.style.background = backgroundColor;
      button.disabled = disabled;
    }
  }

  /**
   * Show loading state for button
   */
  showButtonLoading(buttonId, loadingText = 'Processing...') {
    const button = document.getElementById(buttonId);
    if (button) {
      button.dataset.originalText = button.textContent;
      button.textContent = loadingText;
      button.disabled = true;
      button.style.background = 'var(--primary-color)';
    }
  }

  /**
   * Hide loading state for button
   */
  hideButtonLoading(buttonId, originalText = null) {
    const button = document.getElementById(buttonId);
    if (button) {
      button.textContent = originalText || button.dataset.originalText || 'Submit';
      button.disabled = false;
      button.style.background = 'var(--success-color)';
    }
  }

  /**
   * Update status message
   */
  updateStatus(message, type = 'info') {
    const statusElement = document.getElementById('status-text');
    const statusContainer = document.getElementById('communication-status');
    
    if (statusElement && statusContainer) {
      statusElement.textContent = message;
      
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
        case 'error':
          statusContainer.style.background = 'rgba(244, 67, 54, 0.2)';
          statusContainer.style.border = '1px solid rgba(244, 67, 54, 0.5)';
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
   * Show notification
   */
  showNotification(message, type = 'info', duration = 3000) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      border-radius: var(--border-radius-small);
      color: white;
      font-weight: 500;
      z-index: 10000;
      transform: translateX(100%);
      transition: transform 0.3s ease;
      max-width: 300px;
      word-wrap: break-word;
    `;
    
    // Set background color based on type
    switch (type) {
      case 'success':
        notification.style.background = 'var(--success-color)';
        break;
      case 'error':
        notification.style.background = 'var(--error-color)';
        break;
      case 'warning':
        notification.style.background = 'var(--warning-color)';
        break;
      case 'info':
      default:
        notification.style.background = 'var(--accent-color)';
        break;
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    requestAnimationFrame(() => {
      notification.style.transform = 'translateX(0)';
    });
    
    // Auto remove
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, duration);
  }

  /**
   * Show error message
   */
  showError(message, error = null) {
    let errorMessage = message;
    
    if (error) {
      if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Cannot connect to server. Please check if the backend is running.';
      } else if (error.message.includes('timeout')) {
        errorMessage = 'Request timed out. Please try again.';
      } else if (error.message.includes('HTTP')) {
        errorMessage = `Server error: ${error.message}`;
      } else {
        errorMessage = error.message || message;
      }
    }
    
    this.showNotification(errorMessage, 'error', 5000);
  }

  /**
   * Show success message
   */
  showSuccess(message) {
    this.showNotification(message, 'success', 3000);
  }

  /**
   * Show info message
   */
  showInfo(message) {
    this.showNotification(message, 'info', 3000);
  }

  /**
   * Show warning message
   */
  showWarning(message) {
    this.showNotification(message, 'warning', 4000);
  }

  /**
   * Scroll to bottom of conversation
   */
  scrollToBottom() {
    if (this.conversationContent) {
      this.conversationContent.scrollTop = this.conversationContent.scrollHeight;
    }
  }

  /**
   * Focus on text input
   */
  focusTextInput() {
    const editTranscript = document.getElementById('edit-transcript');
    if (editTranscript) {
      editTranscript.focus();
      editTranscript.select();
    }
  }

  /**
   * Clear text input
   */
  clearTextInput() {
    const editTranscript = document.getElementById('edit-transcript');
    if (editTranscript) {
      editTranscript.value = '';
    }
  }

  /**
   * Set text input value
   */
  setTextInput(value) {
    const editTranscript = document.getElementById('edit-transcript');
    if (editTranscript) {
      editTranscript.value = value;
    }
  }

  /**
   * Get text input value
   */
  getTextInput() {
    const editTranscript = document.getElementById('edit-transcript');
    return editTranscript ? editTranscript.value.trim() : '';
  }

  /**
   * Show custom ask button
   */
  showCustomAskButton() {
    const customButton = document.getElementById('btn-ask-computer');
    if (customButton) {
      customButton.style.display = 'block';
    }
  }

  /**
   * Hide custom ask button
   */
  hideCustomAskButton() {
    const customButton = document.getElementById('btn-ask-computer');
    if (customButton) {
      customButton.style.display = 'none';
    }
  }

  /**
   * Add conversation item with animation
   */
  addConversationItem(html) {
    if (this.conversationContent) {
      const item = document.createElement('div');
      item.className = 'conversation-item';
      item.innerHTML = html;
      item.style.opacity = '0';
      item.style.transform = 'translateY(20px)';
      
      this.conversationContent.appendChild(item);
      
      // Animate in
      requestAnimationFrame(() => {
        item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
      });
      
      // Scroll to bottom
      this.scrollToBottom();
    }
  }

  /**
   * Update results table with animation
   */
  updateResultsTable(html) {
    const resultsTable = document.getElementById('results-table');
    if (resultsTable) {
      resultsTable.style.opacity = '0';
      resultsTable.style.transform = 'translateY(20px)';
      
      resultsTable.innerHTML = html;
      
      // Animate in
      requestAnimationFrame(() => {
        resultsTable.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        resultsTable.style.opacity = '1';
        resultsTable.style.transform = 'translateY(0)';
      });
    }
  }

  /**
   * Show loading spinner
   */
  showLoading(elementId, message = 'Loading...') {
    const element = document.getElementById(elementId);
    if (element) {
      element.innerHTML = `
        <div class="loading-spinner">
          <div class="spinner"></div>
          <div class="loading-text">${message}</div>
        </div>
      `;
    }
  }

  /**
   * Hide loading spinner
   */
  hideLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.innerHTML = '';
    }
  }

  /**
   * Create loading spinner HTML
   */
  createLoadingSpinner(message = 'Loading...') {
    return `
      <div class="loading-spinner" style="
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 40px;
        color: var(--text-light);
      ">
        <div class="spinner" style="
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid var(--primary-color);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 10px;
        "></div>
        <div class="loading-text">${message}</div>
      </div>
      <style>
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      </style>
    `;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UIService;
}
