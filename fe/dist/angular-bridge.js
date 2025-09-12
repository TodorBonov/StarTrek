// 🔥 Angular Bridge - Communication between Overlay and Main Angular App
// This file should be included in your Angular application

(function() {
  'use strict';
  
  console.log('🚀 Angular Bridge initialized');
  
  // Global object to store the latest results
  window.angularApp = {
    lastResults: null,
    listeners: [],
    
    // Function to update results (called by overlay)
    updateResults: function(data) {
      console.log('📊 Angular Bridge: Received new results:', data);
      this.lastResults = data;
      this.notifyListeners(data);
    },
    
    // Add listener for results updates
    addListener: function(callback) {
      this.listeners.push(callback);
      console.log('👂 Angular Bridge: Listener added, total listeners:', this.listeners.length);
    },
    
    // Remove listener
    removeListener: function(callback) {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
        console.log('👂 Angular Bridge: Listener removed, total listeners:', this.listeners.length);
      }
    },
    
    // Notify all listeners
    notifyListeners: function(data) {
      console.log('📢 Angular Bridge: Notifying', this.listeners.length, 'listeners');
      this.listeners.forEach((callback, index) => {
        try {
          callback(data);
        } catch (error) {
          console.error('❌ Angular Bridge: Error in listener', index, ':', error);
        }
      });
    },
    
    // Get latest results
    getLatestResults: function() {
      return this.lastResults;
    }
  };
  
  // Listen for custom events from overlay
  document.addEventListener('chatgptResultsReceived', function(event) {
    console.log('📡 Angular Bridge: Received event:', event.detail);
    window.angularApp.updateResults(event.detail);
  });
  
  // Listen for global variable changes (fallback)
  let lastResultsCheck = null;
  setInterval(function() {
    if (window.lastChatGPTResults && window.lastChatGPTResults !== lastResultsCheck) {
      console.log('📡 Angular Bridge: Detected new results in global variable');
      lastResultsCheck = window.lastChatGPTResults;
      window.angularApp.updateResults(window.lastChatGPTResults);
    }
  }, 1000);
  
  console.log('✅ Angular Bridge setup complete');
  
})();
