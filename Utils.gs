/**
 * Utils Module - Utility Functions
 * Validation, sanitization, database operations, formatting, logging, scoring
 */

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

function validateRequired(value, fieldName) {
  if (value === null || value === undefined) {
    return { valid: false, message: fieldName + ' harus diisi.' };
  }
  var stringValue = String(value).trim();
  if (stringValue.length === 0) {
    return { valid: false, message: fieldName + ' harus diisi.' };
  }
  return { valid: true, message: '' };
}

function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return { valid: false, message: 'Email harus diisi.' };
  }
  var trimmedEmail = email.trim();
  if (trimmedEmail.length === 0) {
    return { valid: false, message: 'Email tidak boleh kosong.' };
  }
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    return { valid: false, message: 'Format email tidak valid.' };
  }
  return { valid: true, message: '' };
}

function validateNumeric(value, min, max, fieldName) {
  var num = Number(value);
  if (isNaN(num)) {
    return { valid: false, message: fieldName + ' harus berupa angka.' };
  }
  if (min !== undefined && num < min) {
    return { valid: false, message: fieldName + ' minimal ' + min + '.' };
  }
  if (max !== undefined && num > max) {
    return { valid: false, message: fieldName + ' maksimal ' + max + '.' };
  }
  return { valid: true, message: '' };
}

// ============================================================================
// SANITIZATION FUNCTIONS
// ============================================================================

function sanitizeInput(input) {
  if (!input || typeof input !== 'string') return '';
  return input.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// ============================================================================
// DATABASE OPERATIONS
// ============================================================================

var _cachedSpreadsheet = null;

function getSpreadsheet() {
  if (!_cachedSpreadsheet) {
    _cachedSpreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  return _cachedSpreadsheet;
}

function getSheetByName(sheetName) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" tidak ditemukan.');
  }
  return sheet;
}

function getNextId(sheetName) {
  var sheet = getSheetByName(sheetName);
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return sheetName.toUpperCase().substring(0, 3) + '_001';
  var lastId = sheet.getRange(lastRow, 1).getValue();
  var prefix = sheetName.toUpperCase().substring(0, 3) + '_';
  if (lastId && String(lastId).indexOf(prefix) === 0) {
    var num = parseInt(String(lastId).replace(prefix, ''), 10);
    var next = num + 1;
    var nextStr = String(next);
    while (nextStr.length < 3) nextStr = '0' + nextStr;
    return prefix + nextStr;
  }
  return prefix + '001';
}

function findRowById(sheet, id) {
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      return { found: true, rowIndex: i + 1, data: data[i] };
    }
  }
  return { found: false, rowIndex: -1, data: null };
}

function updateRow(sheet, rowIndex, rowData) {
  var range = sheet.getRange(rowIndex, 1, 1, rowData.length);
  range.setValues([rowData]);
}

function deleteRow(sheet, rowIndex) {
  sheet.deleteRow(rowIndex);
}

// ============================================================================
// FORMATTING FUNCTIONS
// ============================================================================

function formatDate(date) {
  if (!date) return '-';
  var d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  var day = d.getDate();
  var month = d.getMonth() + 1;
  var year = d.getFullYear();
  var hours = d.getHours();
  var minutes = d.getMinutes();
  if (day < 10) day = '0' + day;
  if (month < 10) month = '0' + month;
  if (hours < 10) hours = '0' + hours;
  if (minutes < 10) minutes = '0' + minutes;
  return day + '/' + month + '/' + year + ' ' + hours + ':' + minutes;
}

function formatNumber(num) {
  if (num === null || num === undefined) return '0';
  return Number(num).toLocaleString('id-ID');
}

function formatPercentage(value) {
  if (value === null || value === undefined) return '0%';
  return Math.round(Number(value) * 100) / 100 + '%';
}

// ============================================================================
// LOGGING FUNCTIONS
// ============================================================================

function logActivity(userId, actionType, entityType, entityId, details) {
  try {
    var logSheet = getSheetByName(SHEET_NAMES.LOG_AKTIVITAS);
    var logId = getNextId(SHEET_NAMES.LOG_AKTIVITAS);
    var now = new Date().toISOString();
    var detailsStr = '';
    if (details) {
      try { detailsStr = JSON.stringify(details); } catch (e) { detailsStr = String(details); }
    }
    logSheet.appendRow([
      logId, userId || '', actionType || '', entityType || '',
      entityId || '', detailsStr, '', now
    ]);
  } catch (error) {
    Logger.log('Error in logActivity: ' + error.toString());
  }
}

// ============================================================================
// SCORING FUNCTIONS
// ============================================================================

function calculateScore(answers, soalList, passingScorePercentage) {
  var totalScore = 0;
  var totalPossible = 0;
  for (var i = 0; i < soalList.length; i++) {
    var soal = soalList[i];
    var points = Number(soal.points) || 10;
    totalPossible += points;
    var studentAnswer = answers[soal.id];
    if (studentAnswer && String(studentAnswer).toUpperCase() === String(soal.correct_answer).toUpperCase()) {
      totalScore += points;
    }
  }
  var percentage = totalPossible > 0 ? (totalScore / totalPossible) * 100 : 0;
  var passFailStatus = percentage >= passingScorePercentage ? PASS_FAIL_STATUS.PASS : PASS_FAIL_STATUS.FAIL;
  return {
    totalScore: totalScore,
    totalPossible: totalPossible,
    percentage: percentage,
    passFailStatus: passFailStatus
  };
}
