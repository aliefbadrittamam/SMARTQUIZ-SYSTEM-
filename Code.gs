/**
 * Smart Quiz System - Code.gs
 * Main entry point, constants, routing, and database initialization
 */

var SPREADSHEET_ID = '1_sIWO-SwGfpDFPbIz5-h1uQlCtDDfSZ3odT7tNYdl9E';

var SHEET_NAMES = {
  USERS: 'users',
  SOAL: 'soal',
  UJIAN: 'ujian',
  HASIL: 'hasil',
  LOG_AKTIVITAS: 'log_aktivitas'
};

var ROLES = { ADMIN: 'Admin', GURU: 'Guru', PENGAWAS: 'Pengawas', SISWA: 'Siswa' };
var SESSION_CONFIG = { EXPIRATION_HOURS: 8, PROPERTY_KEY: 'userSession' };

var VALIDATION = {
  USERNAME_MIN_LENGTH: 3, USERNAME_MAX_LENGTH: 50,
  PASSWORD_MIN_LENGTH: 8, FULLNAME_MIN_LENGTH: 3, FULLNAME_MAX_LENGTH: 100,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  QUESTION_MAX_LENGTH: 1000, OPTION_MAX_LENGTH: 500,
  MIN_POINTS: 1, MAX_POINTS: 100,
  MIN_DURATION_MINUTES: 1, MAX_DURATION_MINUTES: 480,
  MIN_PASSING_SCORE: 0, MAX_PASSING_SCORE: 100,
  MAX_WARNINGS: 3
};

var DIFFICULTY_LEVELS = { EASY: 'Easy', MEDIUM: 'Medium', HARD: 'Hard' };
var ACTION_TYPES = { LOGIN: 'LOGIN', LOGOUT: 'LOGOUT', CREATE: 'CREATE', UPDATE: 'UPDATE', DELETE: 'DELETE', VIOLATION: 'VIOLATION' };
var ENTITY_TYPES = { USER: 'USER', SOAL: 'SOAL', UJIAN: 'UJIAN', HASIL: 'HASIL' };
var VIOLATION_TYPES = { FULLSCREEN_EXIT: 'FULLSCREEN_EXIT', TAB_SWITCH: 'TAB_SWITCH', MANUAL_TERMINATION: 'MANUAL_TERMINATION' };
var PASS_FAIL_STATUS = { PASS: 'Pass', FAIL: 'Fail' };

var PAGE_FILE_MAP = {
  'admin': 'admin-html',
  'guru': 'guruhtml',
  'pengawas': 'pengawashtml',
  'siswa': 'siswahtml',
  'ujian': 'ujianhtml'
};

// ============================================================================
// WEB APP ENTRY POINTS
// ============================================================================

function doGet(e) {
  try {
    var page = (e && e.parameter && e.parameter.page) ? e.parameter.page : 'login';
    var sessionId = (e && e.parameter) ? e.parameter.sessionId : null;
    
    if (page === 'login' || !sessionId) {
      return HtmlService.createHtmlOutputFromFile('login')
        .setTitle('Smart Quiz System - Login')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }
    
    var session = validateSession(sessionId);
    if (!session.valid) {
      return HtmlService.createHtmlOutputFromFile('login')
        .setTitle('Smart Quiz System - Login')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }
    
    var role = session.role;
    if (!isAuthorized(role, page)) {
      return createErrorPage('Unauthorized', 'Anda tidak memiliki akses.');
    }
    
    return servePage(page, session);
  } catch (error) {
    Logger.log('Error in doGet: ' + error.toString());
    return createErrorPage('System Error', 'DEBUG: ' + error.toString());
  }
}

function doPost(e) {
  return ContentService.createTextOutput(JSON.stringify({
    success: false, message: 'POST not supported.'
  })).setMimeType(ContentService.MimeType.JSON);
}

function getWebAppUrl() {
  return ScriptApp.getService().getUrl();
}

function isAuthorized(role, page) {
  var pageRoleMap = {
    'admin': [ROLES.ADMIN], 'guru': [ROLES.GURU],
    'pengawas': [ROLES.PENGAWAS], 'siswa': [ROLES.SISWA], 'ujian': [ROLES.SISWA]
  };
  var allowedRoles = pageRoleMap[page];
  if (!allowedRoles) return false;
  return allowedRoles.indexOf(role) !== -1;
}

function servePage(page, session) {
  var pageTitles = {
    'admin': 'Admin Dashboard', 'guru': 'Guru Dashboard',
    'pengawas': 'Pengawas Dashboard', 'siswa': 'Siswa Dashboard', 'ujian': 'Ujian'
  };
  var title = 'Smart Quiz System - ' + (pageTitles[page] || page);
  var fileName = PAGE_FILE_MAP[page] || page;
  return HtmlService.createHtmlOutputFromFile(fileName)
    .setTitle(title)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function createErrorPage(title, message) {
  var html = '<!DOCTYPE html><html><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
    '<title>' + title + '</title>' +
    '<style>body{font-family:Poppins,sans-serif;background:#F0F2F5;color:#1a1a2e;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}' +
    '.card{background:#fff;border:1px solid #E5E7EB;border-radius:20px;padding:48px;text-align:center;max-width:400px;box-shadow:0 4px 20px rgba(0,0,0,0.06)}' +
    'h1{color:#FF6B6B;margin-bottom:16px}p{color:#6B7280}</style></head>' +
    '<body><div class="card"><h1>' + title + '</h1><p>' + message + '</p></div></body></html>';
  return HtmlService.createHtmlOutput(html)
    .setTitle(title)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ============================================================================
// DATABASE INITIALIZATION
// ============================================================================

function initializeDatabase() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheets = [
    { name: SHEET_NAMES.USERS, headers: ['id','username','password_hash','full_name','email','role','created_at','updated_at'] },
    { name: SHEET_NAMES.SOAL, headers: ['id','guru_id','question_text','option_a','option_b','option_c','option_d','option_e','correct_answer','subject','difficulty_level','points','created_at','updated_at'] },
    { name: SHEET_NAMES.UJIAN, headers: ['id','guru_id','title','description','start_datetime','end_datetime','duration_minutes','passing_score_percentage','soal_ids','random_order','anti_cheat_enabled','created_at','updated_at'] },
    { name: SHEET_NAMES.HASIL, headers: ['id','siswa_id','ujian_id','answers_json','score','percentage','pass_fail_status','violation_count','start_time','submit_time','created_at'] },
    { name: SHEET_NAMES.LOG_AKTIVITAS, headers: ['id','user_id','action_type','entity_type','entity_id','details','ip_address','timestamp'] }
  ];
  for (var i = 0; i < sheets.length; i++) {
    var sheetConfig = sheets[i];
    var sheet = ss.getSheetByName(sheetConfig.name);
    if (!sheet) {
      sheet = ss.insertSheet(sheetConfig.name);
      sheet.getRange(1, 1, 1, sheetConfig.headers.length).setValues([sheetConfig.headers]);
      sheet.getRange(1, 1, 1, sheetConfig.headers.length).setFontWeight('bold').setBackground('#4285f4').setFontColor('#ffffff');
      sheet.setFrozenRows(1);
      Logger.log('Sheet "' + sheetConfig.name + '" berhasil dibuat.');
    } else {
      Logger.log('Sheet "' + sheetConfig.name + '" sudah ada.');
    }
  }
  Logger.log('Database initialization selesai!');
}

// ============================================================================
// SEED DATA FUNCTIONS
// ============================================================================

function seedAdminUser() {
  var usersSheet = getSheetByName(SHEET_NAMES.USERS);
  var allData = usersSheet.getDataRange().getValues();
  for (var i = 1; i < allData.length; i++) {
    if (allData[i][5] === ROLES.ADMIN) {
      Logger.log('Admin sudah ada. Skip.');
      return;
    }
  }
  var userId = getNextId(SHEET_NAMES.USERS);
  var passwordHash = hashPassword('admin123');
  var now = new Date().toISOString();
  usersSheet.appendRow([userId, 'admin', passwordHash, 'System Administrator', 'admin@smartquiz.com', ROLES.ADMIN, now, now]);
  Logger.log('Admin berhasil dibuat! Username: admin, Password: admin123');
}

function seedSampleData() {
  var usersSheet = getSheetByName(SHEET_NAMES.USERS);
  var now = new Date().toISOString();
  var sampleUsers = [
    { username: 'guru1', password: 'guru1234', fullName: 'Budi Santoso', email: 'guru1@school.com', role: ROLES.GURU },
    { username: 'guru2', password: 'guru1234', fullName: 'Siti Rahayu', email: 'guru2@school.com', role: ROLES.GURU },
    { username: 'pengawas1', password: 'pengawas1234', fullName: 'Ahmad Wijaya', email: 'pengawas1@school.com', role: ROLES.PENGAWAS },
    { username: 'siswa1', password: 'siswa1234', fullName: 'Rina Putri', email: 'siswa1@school.com', role: ROLES.SISWA },
    { username: 'siswa2', password: 'siswa1234', fullName: 'Doni Pratama', email: 'siswa2@school.com', role: ROLES.SISWA },
    { username: 'siswa3', password: 'siswa1234', fullName: 'Maya Sari', email: 'siswa3@school.com', role: ROLES.SISWA }
  ];
  for (var i = 0; i < sampleUsers.length; i++) {
    var user = sampleUsers[i];
    var userId = getNextId(SHEET_NAMES.USERS);
    usersSheet.appendRow([userId, user.username, hashPassword(user.password), user.fullName, user.email, user.role, now, now]);
  }
  Logger.log('Sample data berhasil dibuat! (2 Guru, 1 Pengawas, 3 Siswa)');
}
