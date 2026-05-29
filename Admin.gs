/**
 * Admin Module - Admin.gs
 * User management, statistics, export, backup
 */

function createUser(sessionId, userData) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var fields = [
      { value: userData.username, name: 'Username' },
      { value: userData.password, name: 'Password' },
      { value: userData.fullName, name: 'Nama Lengkap' },
      { value: userData.email, name: 'Email' },
      { value: userData.role, name: 'Role' }
    ];
    for (var f = 0; f < fields.length; f++) {
      var v = validateRequired(fields[f].value, fields[f].name);
      if (!v.valid) return { success: false, message: v.message };
    }
    var username = String(userData.username).trim();
    if (username.length < VALIDATION.USERNAME_MIN_LENGTH || username.length > VALIDATION.USERNAME_MAX_LENGTH) {
      return { success: false, message: 'Username harus antara ' + VALIDATION.USERNAME_MIN_LENGTH + ' - ' + VALIDATION.USERNAME_MAX_LENGTH + ' karakter.' };
    }
    if (String(userData.password).length < VALIDATION.PASSWORD_MIN_LENGTH) {
      return { success: false, message: 'Password harus minimal ' + VALIDATION.PASSWORD_MIN_LENGTH + ' karakter.' };
    }
    var emailVal = validateEmail(userData.email);
    if (!emailVal.valid) return { success: false, message: emailVal.message };
    var validRoles = [ROLES.ADMIN, ROLES.GURU, ROLES.PENGAWAS, ROLES.SISWA];
    if (validRoles.indexOf(userData.role) === -1) return { success: false, message: 'Role tidak valid.' };
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var allData = usersSheet.getDataRange().getValues();
    for (var i = 1; i < allData.length; i++) {
      if (allData[i][1] === username) return { success: false, message: 'Username sudah digunakan.' };
      if (allData[i][4] === String(userData.email).trim()) return { success: false, message: 'Email sudah terdaftar.' };
    }
    var userId = getNextId(SHEET_NAMES.USERS);
    var passwordHash = hashPassword(userData.password);
    var now = new Date().toISOString();
    usersSheet.appendRow([userId, username, passwordHash, sanitizeInput(String(userData.fullName).trim()), String(userData.email).trim(), userData.role, now, now]);
    var session = validateSession(sessionId);
    logActivity(session.userId, ACTION_TYPES.CREATE, ENTITY_TYPES.USER, userId, { username: username, role: userData.role });
    return { success: true, message: 'User berhasil dibuat.', userId: userId };
  } catch (error) {
    Logger.log('Error in createUser: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat membuat user.' };
  }
}

function updateUser(sessionId, userId, userData) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var result = findRowById(usersSheet, userId);
    if (!result.found) return { success: false, message: 'User tidak ditemukan.' };
    var currentData = result.data;
    var allData = usersSheet.getDataRange().getValues();
    if (userData.username && userData.username !== currentData[1]) {
      for (var i = 1; i < allData.length; i++) {
        if (allData[i][1] === userData.username && String(allData[i][0]) !== String(userId)) return { success: false, message: 'Username sudah digunakan.' };
      }
    }
    if (userData.email && userData.email !== currentData[4]) {
      var emailVal = validateEmail(userData.email);
      if (!emailVal.valid) return { success: false, message: emailVal.message };
      for (var j = 1; j < allData.length; j++) {
        if (allData[j][4] === userData.email && String(allData[j][0]) !== String(userId)) return { success: false, message: 'Email sudah terdaftar.' };
      }
    }
    var now = new Date().toISOString();
    var updatedRow = [
      userId, userData.username || currentData[1],
      userData.password ? hashPassword(userData.password) : currentData[2],
      userData.fullName ? sanitizeInput(String(userData.fullName).trim()) : currentData[3],
      userData.email || currentData[4], userData.role || currentData[5],
      currentData[6], now
    ];
    updateRow(usersSheet, result.rowIndex, updatedRow);
    var session = validateSession(sessionId);
    logActivity(session.userId, ACTION_TYPES.UPDATE, ENTITY_TYPES.USER, userId, {});
    return { success: true, message: 'User berhasil diupdate.' };
  } catch (error) {
    Logger.log('Error in updateUser: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat mengupdate user.' };
  }
}

function deleteUser(sessionId, userId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var result = findRowById(usersSheet, userId);
    if (!result.found) return { success: false, message: 'User tidak ditemukan.' };
    var username = result.data[1];
    deleteRow(usersSheet, result.rowIndex);
    var session = validateSession(sessionId);
    logActivity(session.userId, ACTION_TYPES.DELETE, ENTITY_TYPES.USER, userId, { deletedUsername: username });
    return { success: true, message: 'User berhasil dihapus.' };
  } catch (error) {
    Logger.log('Error in deleteUser: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat menghapus user.' };
  }
}

function getAllUsers(sessionId, filterRole) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var allData = usersSheet.getDataRange().getValues();
    var users = [];
    for (var i = 1; i < allData.length; i++) {
      var row = allData[i];
      if (filterRole && row[5] !== filterRole) continue;
      users.push({ id: row[0], username: row[1], fullName: row[3], email: row[4], role: row[5], createdAt: row[6], updatedAt: row[7] });
    }
    return { success: true, data: users, message: 'Data berhasil diambil.' };
  } catch (error) {
    Logger.log('Error in getAllUsers: ' + error.toString());
    return { success: false, data: [], message: 'Terjadi kesalahan.' };
  }
}

function getAllSoalAdmin(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var soalSheet = getSheetByName(SHEET_NAMES.SOAL);
    var allData = soalSheet.getDataRange().getValues();
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var usersData = usersSheet.getDataRange().getValues();
    var guruMap = {};
    for (var i = 1; i < usersData.length; i++) { guruMap[usersData[i][0]] = usersData[i][3]; }
    var soalList = [];
    for (var j = 1; j < allData.length; j++) {
      var row = allData[j];
      soalList.push({ id: row[0], guruId: row[1], guruName: guruMap[row[1]] || 'Unknown', questionText: row[2], correctAnswer: row[8], subject: row[9], difficultyLevel: row[10], points: row[11] });
    }
    return { success: true, data: soalList };
  } catch (error) {
    return { success: false, data: [] };
  }
}

function getSystemStatistics(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var usersData = getSheetByName(SHEET_NAMES.USERS).getDataRange().getValues();
    var soalData = getSheetByName(SHEET_NAMES.SOAL).getDataRange().getValues();
    var ujianData = getSheetByName(SHEET_NAMES.UJIAN).getDataRange().getValues();
    var hasilData = getSheetByName(SHEET_NAMES.HASIL).getDataRange().getValues();
    var roleCounts = { Admin: 0, Guru: 0, Pengawas: 0, Siswa: 0 };
    for (var i = 1; i < usersData.length; i++) {
      var role = usersData[i][5];
      if (roleCounts[role] !== undefined) roleCounts[role]++;
    }
    var passCount = 0, failCount = 0;
    for (var j = 1; j < hasilData.length; j++) {
      if (hasilData[j][6] === PASS_FAIL_STATUS.PASS) passCount++; else if (hasilData[j][9]) failCount++;
    }
    return {
      success: true, data: {
        totalUsers: usersData.length - 1, totalSoal: soalData.length - 1,
        totalUjian: ujianData.length - 1, totalHasil: hasilData.length - 1,
        roleCounts: roleCounts, passCount: passCount, failCount: failCount
      }
    };
  } catch (error) {
    Logger.log('Error in getSystemStatistics: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan.' };
  }
}

function getAuditTrail(sessionId, filters) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var logSheet = getSheetByName(SHEET_NAMES.LOG_AKTIVITAS);
    var allData = logSheet.getDataRange().getValues();
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var usersData = usersSheet.getDataRange().getValues();
    var userMap = {};
    for (var i = 1; i < usersData.length; i++) { userMap[usersData[i][0]] = usersData[i][3]; }
    var logs = [];
    var limit = (filters && filters.limit) || 100;
    for (var j = allData.length - 1; j >= 1 && logs.length < limit; j--) {
      var row = allData[j];
      if (filters && filters.actionType && row[2] !== filters.actionType) continue;
      logs.push({ id: row[0], userId: row[1], userName: userMap[row[1]] || 'Unknown', actionType: row[2], entityType: row[3], entityId: row[4], details: row[5], timestamp: row[7] });
    }
    return { success: true, data: logs };
  } catch (error) {
    return { success: false, data: [] };
  }
}

function exportResultsToExcel(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var hasilData = getSheetByName(SHEET_NAMES.HASIL).getDataRange().getValues();
    var usersData = getSheetByName(SHEET_NAMES.USERS).getDataRange().getValues();
    var ujianData = getSheetByName(SHEET_NAMES.UJIAN).getDataRange().getValues();
    var userMap = {}, ujianMap = {};
    for (var i = 1; i < usersData.length; i++) { userMap[usersData[i][0]] = { name: usersData[i][3], username: usersData[i][1] }; }
    for (var j = 1; j < ujianData.length; j++) { ujianMap[ujianData[j][0]] = ujianData[j][2]; }
    var exportSS = SpreadsheetApp.create('Export_Hasil_' + new Date().toISOString().split('T')[0]);
    var sheet = exportSS.getActiveSheet();
    sheet.setName('Hasil Ujian');
    sheet.appendRow(['Nama Siswa', 'Username', 'Ujian', 'Score', 'Persentase', 'Status', 'Pelanggaran', 'Waktu Submit']);
    for (var k = 1; k < hasilData.length; k++) {
      var row = hasilData[k];
      var user = userMap[row[1]] || { name: 'Unknown', username: '-' };
      sheet.appendRow([user.name, user.username, ujianMap[row[2]] || row[2], row[4], row[5], row[6], row[7], row[9]]);
    }
    return { success: true, url: exportSS.getUrl(), message: 'Export berhasil.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat export.' };
  }
}

function exportUsersToExcel(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var usersData = getSheetByName(SHEET_NAMES.USERS).getDataRange().getValues();
    var exportSS = SpreadsheetApp.create('Export_Users_' + new Date().toISOString().split('T')[0]);
    var sheet = exportSS.getActiveSheet();
    sheet.setName('Users');
    sheet.appendRow(['Username', 'Nama Lengkap', 'Email', 'Role', 'Dibuat']);
    for (var i = 1; i < usersData.length; i++) {
      var row = usersData[i];
      sheet.appendRow([row[1], row[3], row[4], row[5], row[6]]);
    }
    return { success: true, url: exportSS.getUrl(), message: 'Export berhasil.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat export.' };
  }
}

function createBackup(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var backupName = 'Backup_SmartQuiz_' + new Date().toISOString().split('T')[0];
    var backup = ss.copy(backupName);
    return { success: true, url: backup.getUrl(), message: 'Backup berhasil dibuat.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat membuat backup.' };
  }
}
