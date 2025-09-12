/**
 * Data Service
 * Handles data processing, formatting, and storage
 */

class DataService {
  constructor() {
    this.conversationHistory = [];
    this.lastResults = null;
    this.maxHistorySize = 100;
  }

  /**
   * Add conversation item to history
   */
  addConversationItem(question, responseData, timestamp = null) {
    const item = {
      id: this.generateId(),
      question: question,
      responseData: responseData,
      timestamp: timestamp || new Date().toISOString(),
      createdAt: new Date()
    };
    
    this.conversationHistory.unshift(item);
    
    // Limit history size
    if (this.conversationHistory.length > this.maxHistorySize) {
      this.conversationHistory = this.conversationHistory.slice(0, this.maxHistorySize);
    }
    
    return item;
  }

  /**
   * Get conversation history
   */
  getConversationHistory(limit = null) {
    if (limit) {
      return this.conversationHistory.slice(0, limit);
    }
    return this.conversationHistory;
  }

  /**
   * Get conversation item by ID
   */
  getConversationItem(id) {
    return this.conversationHistory.find(item => item.id === id);
  }

  /**
   * Clear conversation history
   */
  clearConversationHistory() {
    this.conversationHistory = [];
  }

  /**
   * Set last results
   */
  setLastResults(results) {
    this.lastResults = {
      ...results,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get last results
   */
  getLastResults() {
    return this.lastResults;
  }

  /**
   * Format conversation item for display
   */
  formatConversationItem(item) {
    const timestamp = new Date(item.timestamp).toLocaleTimeString();
    
    let html = `
      <div class="conversation-question">🗣️ ${timestamp} - You asked:</div>
      <div class="conversation-content">${this.escapeHtml(item.question)}</div>
    `;
    
    if (item.responseData) {
      if (item.responseData.sql) {
        html += `
          <div class="conversation-sql">🤖 SQL Generated:</div>
          <div class="conversation-content compact-results">${this.escapeHtml(item.responseData.sql)}</div>
        `;
      }
      
      if (item.responseData.columns && item.responseData.rows) {
        html += `
          <div class="conversation-results">📊 Results (${item.responseData.rows.length} rows):</div>
          <div class="conversation-content compact-results">
            ${this.formatCompactResults(item.responseData)}
          </div>
        `;
      }
    }
    
    return html;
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
   * Format results for table display
   */
  formatResultsTable(responseData) {
    let html = '';
    
    // Question section
    if (responseData.question) {
      html += `
        <div class="question-section">
          <h3 class="question-title">❓ Question Asked</h3>
          <p class="question-text">${this.escapeHtml(responseData.question)}</p>
        </div>
      `;
    }
    
    // SQL section
    if (responseData.sql) {
      html += `
        <div class="sql-section">
          <h3 class="sql-title">🤖 SQL Generated</h3>
          <div class="sql-code">${this.escapeHtml(responseData.sql)}</div>
        </div>
      `;
    }
    
    // Results table section
    html += `
      <div class="results-table-container">
        <h3 class="results-table-title">
          📊 Results (${responseData.rows.length} row${responseData.rows.length !== 1 ? 's' : ''})
        </h3>
        <div style="overflow-x:auto;">
          <table class="results-table">
    `;
    
    // Header row
    html += '<thead><tr>';
    responseData.columns.forEach(col => {
      html += `<th>${this.escapeHtml(col)}</th>`;
    });
    html += '</tr></thead>';
    
    // Data rows
    html += '<tbody>';
    responseData.rows.forEach((row, index) => {
      html += '<tr>';
      row.forEach(cell => {
        html += `<td>${this.escapeHtml(cell)}</td>`;
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    
    // Add row count info
    html += `<div class="results-table-info">Showing ${responseData.rows.length} row${responseData.rows.length !== 1 ? 's' : ''}</div>`;
    html += '</div>';
    
    return html;
  }

  /**
   * Format data for Angular communication
   */
  formatForAngular(question, responseData) {
    return {
      question: question,
      sql: responseData.sql,
      columns: responseData.columns,
      rows: responseData.rows,
      timestamp: new Date().toISOString(),
      totalRows: responseData.rows.length,
      id: this.generateId()
    };
  }

  /**
   * Validate response data
   */
  validateResponseData(data) {
    if (!data) {
      return { valid: false, error: 'No data provided' };
    }
    
    if (!data.columns || !Array.isArray(data.columns)) {
      return { valid: false, error: 'Invalid columns data' };
    }
    
    if (!data.rows || !Array.isArray(data.rows)) {
      return { valid: false, error: 'Invalid rows data' };
    }
    
    if (data.columns.length === 0) {
      return { valid: false, error: 'No columns found' };
    }
    
    if (data.rows.length === 0) {
      return { valid: false, error: 'No rows found' };
    }
    
    // Check if all rows have the same number of columns
    const expectedColumns = data.columns.length;
    for (let i = 0; i < data.rows.length; i++) {
      if (!Array.isArray(data.rows[i]) || data.rows[i].length !== expectedColumns) {
        return { valid: false, error: `Row ${i} has incorrect number of columns` };
      }
    }
    
    return { valid: true };
  }

  /**
   * Sanitize data for display
   */
  sanitizeData(data) {
    if (typeof data === 'string') {
      return this.escapeHtml(data);
    }
    
    if (Array.isArray(data)) {
      return data.map(item => this.sanitizeData(item));
    }
    
    if (typeof data === 'object' && data !== null) {
      const sanitized = {};
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          sanitized[key] = this.sanitizeData(data[key]);
        }
      }
      return sanitized;
    }
    
    return data;
  }

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    if (typeof text !== 'string') {
      return text;
    }
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Generate unique ID
   */
  generateId() {
    return 'id_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
  }

  /**
   * Export conversation history
   */
  exportConversationHistory(format = 'json') {
    const data = {
      exportedAt: new Date().toISOString(),
      totalItems: this.conversationHistory.length,
      items: this.conversationHistory
    };
    
    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    } else if (format === 'csv') {
      return this.convertToCSV(data.items);
    } else {
      throw new Error('Unsupported export format');
    }
  }

  /**
   * Convert conversation history to CSV
   */
  convertToCSV(items) {
    const headers = ['Timestamp', 'Question', 'SQL', 'Columns', 'Rows Count'];
    const rows = items.map(item => [
      item.timestamp,
      item.question,
      item.responseData?.sql || '',
      item.responseData?.columns?.join(';') || '',
      item.responseData?.rows?.length || 0
    ]);
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');
    
    return csvContent;
  }

  /**
   * Import conversation history
   */
  importConversationHistory(data) {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      
      if (!parsed.items || !Array.isArray(parsed.items)) {
        throw new Error('Invalid data format');
      }
      
      this.conversationHistory = parsed.items;
      return { success: true, count: parsed.items.length };
      
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get conversation statistics
   */
  getStatistics() {
    const totalQuestions = this.conversationHistory.length;
    const questionsWithSQL = this.conversationHistory.filter(item => item.responseData?.sql).length;
    const questionsWithResults = this.conversationHistory.filter(item => item.responseData?.rows?.length > 0).length;
    
    const totalRows = this.conversationHistory.reduce((sum, item) => {
      return sum + (item.responseData?.rows?.length || 0);
    }, 0);
    
    const averageRowsPerQuestion = totalQuestions > 0 ? Math.round(totalRows / totalQuestions) : 0;
    
    return {
      totalQuestions,
      questionsWithSQL,
      questionsWithResults,
      totalRows,
      averageRowsPerQuestion,
      successRate: totalQuestions > 0 ? Math.round((questionsWithResults / totalQuestions) * 100) : 0
    };
  }

  /**
   * Search conversation history
   */
  searchConversationHistory(query, options = {}) {
    const {
      caseSensitive = false,
      searchInQuestion = true,
      searchInSQL = true,
      searchInResults = false
    } = options;
    
    const searchQuery = caseSensitive ? query : query.toLowerCase();
    
    return this.conversationHistory.filter(item => {
      let matches = false;
      
      if (searchInQuestion) {
        const question = caseSensitive ? item.question : item.question.toLowerCase();
        matches = matches || question.includes(searchQuery);
      }
      
      if (searchInSQL && item.responseData?.sql) {
        const sql = caseSensitive ? item.responseData.sql : item.responseData.sql.toLowerCase();
        matches = matches || sql.includes(searchQuery);
      }
      
      if (searchInResults && item.responseData?.rows) {
        const results = item.responseData.rows.flat().join(' ').toLowerCase();
        matches = matches || results.includes(searchQuery);
      }
      
      return matches;
    });
  }

  /**
   * Clear all data
   */
  clearAllData() {
    this.conversationHistory = [];
    this.lastResults = null;
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataService;
}
