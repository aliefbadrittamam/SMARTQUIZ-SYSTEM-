/**
 * Smart Quiz System - Main Entry Point
 * Google Apps Script Web Application for Computer-Based Testing
 * 
 * This file serves as the router and contains global constants
 */

// ============================================================================
// GLOBAL CONSTANTS
// ============================================================================

/**
 * Spreadsheet ID - MUST be configured after creating the spreadsheet
 * To get the ID: Open your Google Spreadsheet and copy the ID from the URL
 * URL format: https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit
 */
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';

/**
 * Sheet names for database tables
 */
const SHEET_NAMES = {
  USERS: 'users',
  SOAL: 'soal',
  UJIAN: 'ujian',
  HASIL: 'hasil',
  LOG_AKTIVITAS: 'log_aktivitas'
};

/**
 * User roles
 */
const ROLES = {
  ADMIN: 'Admin',
  GURU: 'Guru',
  PENGAWAS: 'Pengawas',
  SISWA: 'Siswa'
};

/**
 * Session configuration
 */
const SESSION_CONFIG = {
  EXPIRATION_HOURS: 8,
  PROPERTY_KEY: 'userSession'
};

/**
 * Validation constants
 */
const VALIDATION = {
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 50,
  PASSWORD_MIN_LENGTH: 8,
  FULLNAME_MIN_LENGTH: 3,
  FULLNAME_MAX_LENGTH: 100,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  QUESTION_MAX_LENGTH: 1000,
  OPTION_MAX_LENGTH: 500,
  TITLE_MAX_LENGTH: 200,
  DESCRIPTION_MAX_LENGTH: 1000,
  MIN_DURATION_MINUTES: 1,
  MAX_DURATION_MINUTES: 480,
  MIN_PASSING_SCORE: 0,
  MAX_PASSING_SCORE: 100,
  MIN_POINTS: 1,
  MAX_POINTS: 100,
  MAX_WARNINGS: 3
};

/**
 * Difficulty levels for questions
 */
const DIFFICULTY_LEVELS = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard'
};

/**
 * Action types for audit logging
 */
const ACTION_TYPES = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  VIOLATION: 'VIOLATION'
};

/**
 * Entity types for audit logging
 */
const ENTITY_TYPES = {
  USER: 'USER',
  SOAL: 'SOAL',
  UJIAN: 'UJIAN',
  HASIL: 'HASIL'
};

/**
 * Violation types for anti-cheat system
 */
const VIOLATION_TYPES = {
  FULLSCREEN_EXIT: 'FULLSCREEN_EXIT',
  TAB_SWITCH: 'TAB_SWITCH',
  MANUAL_TERMINATION: 'MANUAL_TERMINATION'
};

/**
 * Pass/Fail status
 */
const PASS_FAIL_STATUS = {
  PASS: 'Pass',
  FAIL: 'Fail'
};

// ============================================================================
// WEB APP ENTRY POINTS
// ============================================================================

/**
 * Handle GET requests - serves HTML pages
 * This is the main entry point for the web application
 * 
 * @param {Object} e - Event object containing request parameters
 * @returns {HtmlOutput} HTML page to display
 */
function doGet(e) {
  try {
    // Get page parameter (default to login)
    const page = e.parameter.page || 'login';
    
    // Check if user is authenticated (except for login page)
    if (page !== 'login') {
      const sessionId = e.parameter.sessionId;
      const session = validateSession(sessionId);
      
      if (!session.valid) {
        // Redirect to login if session is invalid
        return HtmlService.createHtmlOutputFromFile('login')
          .setTitle('Smart Quiz System - Login')
          .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
      }
      
      // Route to appropriate page based on role
      const role = session.role;
      
      // Check authorization for the requested page
      if (!isAuthorized(role, page)) {
        return createErrorPage('Unauthorized Access', 'You do not have permission to access this page.');
      }
      
      // Serve the requested page
      return servePage(page, session);
    }
    
    // Serve login page
    return HtmlService.createHtmlOutputFromFile('login')
      .setTitle('Smart Quiz System - Login')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
      
  } catch (error) {
    Logger.log('Error in doGet: ' + error.toString());
    return createErrorPage('System Error', 'An error occurred while loading the page. Please try again later.');
  }
}

/**
 * Handle POST requests (currently not used, but included for completeness)
 * 
 * @param {Object} e - Event object containing request parameters
 * @returns {ContentService.TextOutput} JSON response
 */
function doPost(e) {
  try {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'POST requests are not supported. Please use the web interface.'
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log('Error in doPost: ' + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'An error occurred processing your request.'
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ============================================================================
// ROUTING HELPERS
// ============================================================================

/**
 * Check if a role is authorized to access a page
 * 
 * @param {string} role - User role
 * @param {string} page - Page name
 * @returns {boolean} True if authorized, false otherwise
 */
function isAuthorized(role, page) {
  const pageRoleMap = {
    'admin': [ROLES.ADMIN],
    'guru': [ROLES.GURU],
    'pengawas': [ROLES.PENGAWAS],
    'siswa': [ROLES.SISWA],
    'ujian': [ROLES.SISWA]
  };
  
  const allowedRoles = pageRoleMap[page];
  if (!allowedRoles) {
    return false;
  }
  
  return allowedRoles.includes(role);
}

/**
 * Serve the requested HTML page
 * 
 * @param {string} page - Page name
 * @param {Object} session - Session object
 * @returns {HtmlOutput} HTML page
 */
function servePage(page, session) {
  const pageTitles = {
    'admin': 'Smart Quiz System - Admin Dashboard',
    'guru': 'Smart Quiz System - Guru Dashboard',
    'pengawas': 'Smart Quiz System - Pengawas Dashboard',
    'siswa': 'Smart Quiz System - Siswa Dashboard',
    'ujian': 'Smart Quiz System - Ujian'
  };
  
  const title = pageTitles[page] || 'Smart Quiz System';
  
  return HtmlService.createHtmlOutputFromFile(page)
    .setTitle(title)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Create an error page
 * 
 * @param {string} title - Error title
 * @param {string} message - Error message
 * @returns {HtmlOutput} Error page
 */
function createErrorPage(title, message) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
      <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
      <style>
        body {
          font-family: 'Poppins', sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .error-container {
          background: white;
          padding: 3rem;
          border-radius: 15px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
          text-align: center;
          max-width: 500px;
        }
        .error-icon {
          font-size: 4rem;
          color: #dc3545;
          margin-bottom: 1rem;
        }
        h1 {
          color: #333;
          margin-bottom: 1rem;
        }
        p {
          color: #666;
          margin-bottom: 2rem;
        }
      </style>
    </head>
    <body>
      <div class="error-container">
        <div class="error-icon">⚠️</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <a href="?page=login" class="btn btn-primary">Return to Login</a>
      </div>
    </body>
    </html>
  `;
  
  return HtmlService.createHtmlOutput(html)
    .setTitle(title)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ============================================================================
// DATABASE INITIALIZATION
// ============================================================================

/**
 * Initialize the database schema
 * This function should be run once to set up the spreadsheet structure
 * 
 * INSTRUCTIONS:
 * 1. Create a new Google Spreadsheet
 * 2. Copy the Spreadsheet ID from the URL
 * 3. Update the SPREADSHEET_ID constant at the top of this file
 * 4. Run this function from the Apps Script editor (Run > initializeDatabase)
 */
function initializeDatabase() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    // Create or get sheets
    createOrGetSheet(ss, SHEET_NAMES.USERS, getUsersHeaders());
    createOrGetSheet(ss, SHEET_NAMES.SOAL, getSoalHeaders());
    createOrGetSheet(ss, SHEET_NAMES.UJIAN, getUjianHeaders());
    createOrGetSheet(ss, SHEET_NAMES.HASIL, getHasilHeaders());
    createOrGetSheet(ss, SHEET_NAMES.LOG_AKTIVITAS, getLogAktivitasHeaders());
    
    Logger.log('Database initialized successfully!');
    return { success: true, message: 'Database initialized successfully!' };
    
  } catch (error) {
    Logger.log('Error initializing database: ' + error.toString());
    return { success: false, message: 'Error initializing database: ' + error.toString() };
  }
}

/**
 * Create or get a sheet with headers
 * 
 * @param {Spreadsheet} ss - Spreadsheet object
 * @param {string} sheetName - Name of the sheet
 * @param {Array<string>} headers - Array of column headers
 * @returns {Sheet} The created or existing sheet
 */
function createOrGetSheet(ss, sheetName, headers) {
  let sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    // Create new sheet
    sheet = ss.insertSheet(sheetName);
    Logger.log('Created sheet: ' + sheetName);
  } else {
    Logger.log('Sheet already exists: ' + sheetName);
  }
  
  // Check if headers are already set
  const existingHeaders = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const hasHeaders = existingHeaders.some(header => header !== '');
  
  if (!hasHeaders) {
    // Set headers
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Format header row
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('#ffffff');
    
    // Freeze header row
    sheet.setFrozenRows(1);
    
    // Auto-resize columns
    for (let i = 1; i <= headers.length; i++) {
      sheet.autoResizeColumn(i);
    }
    
    Logger.log('Set headers for sheet: ' + sheetName);
  }
  
  return sheet;
}

// ============================================================================
// DATABASE SCHEMA DEFINITIONS
// ============================================================================

/**
 * Get column headers for users sheet
 * Requirements: 28.2
 */
function getUsersHeaders() {
  return [
    'id',
    'username',
    'password_hash',
    'full_name',
    'email',
    'role',
    'created_at',
    'updated_at'
  ];
}

/**
 * Get column headers for soal sheet
 * Requirements: 28.3
 */
function getSoalHeaders() {
  return [
    'id',
    'guru_id',
    'question_text',
    'option_a',
    'option_b',
    'option_c',
    'option_d',
    'option_e',
    'correct_answer',
    'subject',
    'difficulty_level',
    'points',
    'created_at',
    'updated_at'
  ];
}

/**
 * Get column headers for ujian sheet
 * Requirements: 28.4
 */
function getUjianHeaders() {
  return [
    'id',
    'guru_id',
    'title',
    'description',
    'start_datetime',
    'end_datetime',
    'duration_minutes',
    'passing_score_percentage',
    'soal_ids',
    'random_order',
    'anti_cheat_enabled',
    'created_at',
    'updated_at'
  ];
}

/**
 * Get column headers for hasil sheet
 * Requirements: 28.5
 */
function getHasilHeaders() {
  return [
    'id',
    'siswa_id',
    'ujian_id',
    'answers',
    'score',
    'percentage',
    'pass_fail_status',
    'violation_count',
    'start_time',
    'submit_time',
    'created_at'
  ];
}

/**
 * Get column headers for log_aktivitas sheet
 * Requirements: 28.6
 */
function getLogAktivitasHeaders() {
  return [
    'id',
    'user_id',
    'action_type',
    'entity_type',
    'entity_id',
    'details',
    'ip_address',
    'timestamp'
  ];
}
