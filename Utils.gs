/**
 * Utils Module - Utility Functions
 * Provides validation, sanitization, database operations, formatting, and logging functions
 */

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validate that a required field is not empty
 * Requirements: 21.1
 * 
 * @param {*} value - The value to validate
 * @param {string} fieldName - Name of the field for error messages
 * @returns {Object} { valid: boolean, message: string }
 */
function validateRequired(value, fieldName) {
  try {
    // Check for null or undefined
    if (value === null || value === undefined) {
      return {
        valid: false,
        message: `${fieldName} is required and cannot be empty.`
      };
    }
    
    // Convert to string and trim
    const stringValue = String(value).trim();
    
    // Check if empty after trimming
    if (stringValue.length === 0) {
      return {
        valid: false,
        message: `${fieldName} is required and cannot be empty.`
      };
    }
    
    return {
      valid: true,
      message: ''
    };
  } catch (error) {
    Logger.log('Error in validateRequired: ' + error.toString());
    return {
      valid: false,
      message: `Error validating ${fieldName}: ${error.toString()}`
    };
  }
}

/**
 * Validate email format
 * Requirements: 21.4
 * 
 * @param {string} email - Email address to validate
 * @returns {Object} { valid: boolean, message: string }
 */
function validateEmail(email) {
  try {
    // Check if email is provided
    if (!email || typeof email !== 'string') {
      return {
        valid: false,
        message: 'Email is required and must be a string.'
      };
    }
    
    // Trim whitespace
    const trimmedEmail = email.trim();
    
    // Check if empty after trimming
    if (trimmedEmail.length === 0) {
      return {
        valid: false,
        message: 'Email cannot be empty.'
      };
    }
    
    // Use the email pattern from VALIDATION constants in Code.gs
    // Pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailPattern.test(trimmedEmail)) {
      return {
        valid: false,
        message: 'Email format is invalid. Please provide a valid email address (e.g., user@example.com).'
      };
    }
    
    return {
      valid: true,
      message: ''
    };
  } catch (error) {
    Logger.log('Error in validateEmail: ' + error.toString());
    return {
      valid: false,
      message: `Error validating email: ${error.toString()}`
    };
  }
}

/**
 * Validate numeric input within acceptable range
 * Requirements: 21.3
 * 
 * @param {*} value - The value to validate
 * @param {number} min - Minimum acceptable value (inclusive)
 * @param {number} max - Maximum acceptable value (inclusive)
 * @param {string} fieldName - Name of the field for error messages
 * @returns {Object} { valid: boolean, message: string }
 */
function validateNumeric(value, min, max, fieldName) {
  try {
    // Check if value is provided
    if (value === null || value === undefined || value === '') {
      return {
        valid: false,
        message: `${fieldName} is required.`
      };
    }
    
    // Convert to number
    const numValue = Number(value);
    
    // Check if conversion resulted in NaN
    if (isNaN(numValue)) {
      return {
        valid: false,
        message: `${fieldName} must be a valid number.`
      };
    }
    
    // Check if value is finite (not Infinity or -Infinity)
    if (!isFinite(numValue)) {
      return {
        valid: false,
        message: `${fieldName} must be a finite number.`
      };
    }
    
    // Check minimum bound
    if (numValue < min) {
      return {
        valid: false,
        message: `${fieldName} must be at least ${min}.`
      };
    }
    
    // Check maximum bound
    if (numValue > max) {
      return {
        valid: false,
        message: `${fieldName} must be at most ${max}.`
      };
    }
    
    return {
      valid: true,
      message: ''
    };
  } catch (error) {
    Logger.log('Error in validateNumeric: ' + error.toString());
    return {
      valid: false,
      message: `Error validating ${fieldName}: ${error.toString()}`
    };
  }
}

/**
 * Validate date format and range
 * Requirements: 21.5
 * 
 * @param {*} dateValue - The date value to validate (string, Date object, or timestamp)
 * @param {string} fieldName - Name of the field for error messages
 * @returns {Object} { valid: boolean, message: string, date: Date }
 */
function validateDate(dateValue, fieldName) {
  try {
    // Check if date is provided
    if (dateValue === null || dateValue === undefined || dateValue === '') {
      return {
        valid: false,
        message: `${fieldName} is required.`,
        date: null
      };
    }
    
    let dateObj;
    
    // Handle different input types
    if (dateValue instanceof Date) {
      dateObj = dateValue;
    } else if (typeof dateValue === 'string') {
      // Try to parse string as date
      dateObj = new Date(dateValue);
    } else if (typeof dateValue === 'number') {
      // Treat as timestamp
      dateObj = new Date(dateValue);
    } else {
      return {
        valid: false,
        message: `${fieldName} must be a valid date string, Date object, or timestamp.`,
        date: null
      };
    }
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return {
        valid: false,
        message: `${fieldName} is not a valid date.`,
        date: null
      };
    }
    
    // Check if date is within reasonable range (year 1900 to 2100)
    const year = dateObj.getFullYear();
    if (year < 1900 || year > 2100) {
      return {
        valid: false,
        message: `${fieldName} must be between year 1900 and 2100.`,
        date: null
      };
    }
    
    return {
      valid: true,
      message: '',
      date: dateObj
    };
  } catch (error) {
    Logger.log('Error in validateDate: ' + error.toString());
    return {
      valid: false,
      message: `Error validating ${fieldName}: ${error.toString()}`,
      date: null
    };
  }
}

/**
 * Sanitize input to prevent XSS attacks
 * Requirements: 21.2
 * 
 * Removes or escapes potentially dangerous HTML/JavaScript content
 * while preserving safe text content
 * 
 * @param {string} input - The input string to sanitize
 * @returns {string} Sanitized string safe for display
 */
function sanitizeInput(input) {
  try {
    // Handle non-string inputs
    if (input === null || input === undefined) {
      return '';
    }
    
    // Convert to string
    let sanitized = String(input);
    
    // Remove script tags and their content
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    
    // Remove iframe tags and their content
    sanitized = sanitized.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
    
    // Remove object tags and their content
    sanitized = sanitized.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
    
    // Remove embed tags
    sanitized = sanitized.replace(/<embed\b[^<]*>/gi, '');
    
    // Remove on* event handlers (onclick, onload, etc.)
    sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
    sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');
    
    // Remove javascript: protocol
    sanitized = sanitized.replace(/javascript:/gi, '');
    
    // Remove data: protocol (can be used for XSS)
    sanitized = sanitized.replace(/data:text\/html/gi, '');
    
    // Escape HTML special characters
    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
    
    return sanitized;
  } catch (error) {
    Logger.log('Error in sanitizeInput: ' + error.toString());
    // Return empty string on error to be safe
    return '';
  }
}

// ============================================================================
// DATABASE OPERATION FUNCTIONS
// ============================================================================

/**
 * Get a sheet by name from the spreadsheet
 * Requirements: 28.1
 * 
 * @param {string} sheetName - Name of the sheet to retrieve
 * @returns {Sheet} The requested sheet object
 * @throws {Error} If sheet is not found
 */
function getSheetByName(sheetName) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName);
    
    if (!sheet) {
      throw new Error(`Sheet "${sheetName}" not found in spreadsheet.`);
    }
    
    return sheet;
  } catch (error) {
    Logger.log('Error in getSheetByName: ' + error.toString());
    throw error;
  }
}

/**
 * Generate next unique ID for a sheet
 * Uses UUID v4 format for globally unique identifiers
 * Requirements: 28.1
 * 
 * @param {string} sheetName - Name of the sheet (for logging purposes)
 * @returns {string} UUID v4 string
 */
function getNextId(sheetName) {
  try {
    // Generate UUID v4
    return Utilities.getUuid();
  } catch (error) {
    Logger.log('Error in getNextId: ' + error.toString());
    throw error;
  }
}

/**
 * Find a row by ID in a sheet
 * Requirements: 28.1
 * 
 * @param {Sheet} sheet - The sheet to search
 * @param {string} id - The ID to search for
 * @returns {Object} { found: boolean, rowIndex: number, data: Array }
 */
function findRowById(sheet, id) {
  try {
    const data = sheet.getDataRange().getValues();
    
    // Skip header row (index 0)
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === id) {
        return {
          found: true,
          rowIndex: i + 1, // Convert to 1-based index for sheet operations
          data: data[i]
        };
      }
    }
    
    return {
      found: false,
      rowIndex: -1,
      data: null
    };
  } catch (error) {
    Logger.log('Error in findRowById: ' + error.toString());
    throw error;
  }
}

/**
 * Update a row in a sheet
 * Requirements: 28.1
 * 
 * @param {Sheet} sheet - The sheet to update
 * @param {number} rowIndex - The row index (1-based)
 * @param {Array} data - Array of values to write to the row
 * @returns {boolean} Success status
 */
function updateRow(sheet, rowIndex, data) {
  try {
    const numColumns = data.length;
    sheet.getRange(rowIndex, 1, 1, numColumns).setValues([data]);
    return true;
  } catch (error) {
    Logger.log('Error in updateRow: ' + error.toString());
    throw error;
  }
}

/**
 * Delete a row from a sheet
 * Requirements: 28.1
 * 
 * @param {Sheet} sheet - The sheet to delete from
 * @param {number} rowIndex - The row index to delete (1-based)
 * @returns {boolean} Success status
 */
function deleteRow(sheet, rowIndex) {
  try {
    sheet.deleteRow(rowIndex);
    return true;
  } catch (error) {
    Logger.log('Error in deleteRow: ' + error.toString());
    throw error;
  }
}

// ============================================================================
// FORMATTING FUNCTIONS
// ============================================================================

/**
 * Format a timestamp to readable date string
 * Requirements: 12.3, 14.3, 15.2
 * 
 * @param {Date|number|string} timestamp - The timestamp to format
 * @returns {string} Formatted date string (e.g., "2024-01-15 14:30:00")
 */
function formatDate(timestamp) {
  try {
    let date;
    
    if (timestamp instanceof Date) {
      date = timestamp;
    } else if (typeof timestamp === 'number') {
      date = new Date(timestamp);
    } else if (typeof timestamp === 'string') {
      date = new Date(timestamp);
    } else {
      return 'Invalid Date';
    }
    
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    // Format: YYYY-MM-DD HH:MM:SS
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch (error) {
    Logger.log('Error in formatDate: ' + error.toString());
    return 'Error formatting date';
  }
}

/**
 * Format duration in minutes to readable string
 * Requirements: 12.3, 14.3, 15.2
 * 
 * @param {number} minutes - Duration in minutes
 * @returns {string} Formatted duration (e.g., "1h 30m" or "45m")
 */
function formatDuration(minutes) {
  try {
    const numMinutes = Number(minutes);
    
    if (isNaN(numMinutes) || numMinutes < 0) {
      return 'Invalid Duration';
    }
    
    const hours = Math.floor(numMinutes / 60);
    const mins = numMinutes % 60;
    
    if (hours > 0 && mins > 0) {
      return `${hours}h ${mins}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${mins}m`;
    }
  } catch (error) {
    Logger.log('Error in formatDuration: ' + error.toString());
    return 'Error formatting duration';
  }
}

/**
 * Format a number as percentage
 * Requirements: 12.3, 14.3, 15.2
 * 
 * @param {number} value - The value to format (0-100)
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted percentage (e.g., "85.50%")
 */
function formatPercentage(value, decimals = 2) {
  try {
    const numValue = Number(value);
    
    if (isNaN(numValue)) {
      return 'Invalid Percentage';
    }
    
    return numValue.toFixed(decimals) + '%';
  } catch (error) {
    Logger.log('Error in formatPercentage: ' + error.toString());
    return 'Error formatting percentage';
  }
}

// ============================================================================
// LOGGING FUNCTIONS
// ============================================================================

/**
 * Log user activity to audit trail
 * Requirements: 20.1, 20.2, 20.3
 * 
 * @param {string} userId - ID of the user performing the action
 * @param {string} actionType - Type of action (LOGIN, LOGOUT, CREATE, UPDATE, DELETE, VIOLATION)
 * @param {string} entityType - Type of entity affected (USER, SOAL, UJIAN, HASIL)
 * @param {string} entityId - ID of the affected entity (can be null)
 * @param {Object} details - Additional details as object (will be converted to JSON)
 * @returns {boolean} Success status
 */
function logActivity(userId, actionType, entityType, entityId, details) {
  try {
    const sheet = getSheetByName(SHEET_NAMES.LOG_AKTIVITAS);
    
    // Generate new log ID
    const logId = getNextId(SHEET_NAMES.LOG_AKTIVITAS);
    
    // Get client IP address
    const ipAddress = getClientIpAddress();
    
    // Get current timestamp
    const timestamp = new Date();
    
    // Convert details object to JSON string
    const detailsJson = details ? JSON.stringify(details) : '';
    
    // Prepare row data
    const rowData = [
      logId,
      userId || '',
      actionType,
      entityType || '',
      entityId || '',
      detailsJson,
      ipAddress,
      timestamp
    ];
    
    // Append to sheet
    sheet.appendRow(rowData);
    
    return true;
  } catch (error) {
    Logger.log('Error in logActivity: ' + error.toString());
    // Don't throw error - logging failures shouldn't break the main operation
    return false;
  }
}

/**
 * Get client IP address
 * Requirements: 20.1
 * 
 * Note: In Google Apps Script web apps, getting the true client IP is limited.
 * This function returns a placeholder or attempts to get IP from headers.
 * 
 * @returns {string} IP address or placeholder
 */
function getClientIpAddress() {
  try {
    // In Google Apps Script, we don't have direct access to client IP
    // This is a limitation of the platform
    // We return a placeholder that indicates the limitation
    return 'N/A (GAS limitation)';
  } catch (error) {
    Logger.log('Error in getClientIpAddress: ' + error.toString());
    return 'Unknown';
  }
}

// ============================================================================
// SCORING FUNCTIONS
// ============================================================================

/**
 * Calculate score from student answers
 * Requirements: 12.1, 12.2, 12.3, 12.4
 * 
 * @param {Object} answers - Student answers as object { soalId: answer }
 * @param {Array} soalList - Array of soal objects with id, correct_answer, points
 * @param {number} passingScorePercentage - Passing threshold (0-100)
 * @returns {Object} { totalScore, totalPossible, percentage, passFailStatus }
 */
function calculateScore(answers, soalList, passingScorePercentage) {
  try {
    let totalScore = 0;
    let totalPossible = 0;
    
    // Iterate through all soal
    for (let i = 0; i < soalList.length; i++) {
      const soal = soalList[i];
      const soalId = soal.id;
      const correctAnswer = soal.correct_answer;
      const points = Number(soal.points) || 0;
      
      // Add to total possible points
      totalPossible += points;
      
      // Check if student answered this question
      if (answers && answers[soalId]) {
        const studentAnswer = answers[soalId];
        
        // Compare answers (case-insensitive)
        if (String(studentAnswer).toUpperCase() === String(correctAnswer).toUpperCase()) {
          totalScore += points;
        }
      }
    }
    
    // Calculate percentage
    let percentage = 0;
    if (totalPossible > 0) {
      percentage = (totalScore / totalPossible) * 100;
    }
    
    // Determine pass/fail status
    const passFailStatus = percentage >= passingScorePercentage ? 
      PASS_FAIL_STATUS.PASS : 
      PASS_FAIL_STATUS.FAIL;
    
    return {
      totalScore: totalScore,
      totalPossible: totalPossible,
      percentage: percentage,
      passFailStatus: passFailStatus
    };
  } catch (error) {
    Logger.log('Error in calculateScore: ' + error.toString());
    throw error;
  }
}
