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
      users.push({ id: String(row[0]), username: String(row[1] || ''), fullName: String(row[3] || ''), email: String(row[4] || ''), role: String(row[5] || ''), createdAt: row[6] ? String(row[6]) : '', updatedAt: row[7] ? String(row[7]) : '' });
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
      soalList.push({ id: String(row[0]), guruId: String(row[1] || ''), guruName: String(guruMap[row[1]] || 'Unknown'), questionText: String(row[2] || ''), correctAnswer: String(row[8] || ''), subject: String(row[9] || ''), difficultyLevel: String(row[10] || ''), points: Number(row[11]) || 10 });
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

function getChartData(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var hasilData = ss.getSheetByName(SHEET_NAMES.HASIL).getDataRange().getValues();
    var ujianData = ss.getSheetByName(SHEET_NAMES.UJIAN).getDataRange().getValues();
    var soalData = ss.getSheetByName(SHEET_NAMES.SOAL).getDataRange().getValues();
    var usersData = ss.getSheetByName(SHEET_NAMES.USERS).getDataRange().getValues();

    // 1. Participation over time (last 30 days)
    var participationMap = {};
    for (var h = 1; h < hasilData.length; h++) {
      if (hasilData[h][9]) {
        var dateStr = hasilData[h][9] ? String(hasilData[h][9]).substring(0, 10) : '';
        if (dateStr) {
          participationMap[dateStr] = (participationMap[dateStr] || 0) + 1;
        }
      }
    }
    var participationLabels = Object.keys(participationMap).sort().slice(-14);
    var participationValues = participationLabels.map(function(d) { return participationMap[d]; });

    // 2. Average scores by subject
    var subjectScores = {};
    var soalSubjectMap = {};
    for (var s = 1; s < soalData.length; s++) {
      soalSubjectMap[String(soalData[s][0])] = String(soalData[s][9] || 'Umum');
    }
    var ujianSubjectMap = {};
    for (var u = 1; u < ujianData.length; u++) {
      var soalIds = ujianData[u][8] ? String(ujianData[u][8]).split(',') : [];
      if (soalIds.length > 0) {
        ujianSubjectMap[String(ujianData[u][0])] = soalSubjectMap[soalIds[0].trim()] || 'Umum';
      }
    }
    for (var r = 1; r < hasilData.length; r++) {
      if (hasilData[r][9]) {
        var subj = ujianSubjectMap[String(hasilData[r][2])] || 'Umum';
        if (!subjectScores[subj]) subjectScores[subj] = { total: 0, count: 0 };
        subjectScores[subj].total += Number(hasilData[r][5]) || 0;
        subjectScores[subj].count++;
      }
    }
    var subjectLabels = Object.keys(subjectScores);
    var subjectAvgs = subjectLabels.map(function(s) { return Math.round(subjectScores[s].total / subjectScores[s].count); });

    // 3. Pass/fail counts
    var passCount = 0, failCount = 0;
    for (var p = 1; p < hasilData.length; p++) {
      if (hasilData[p][9]) {
        if (String(hasilData[p][6]) === 'PASS') passCount++; else failCount++;
      }
    }

    // 4. Most active guru & siswa
    var guruActivity = {}, siswaActivity = {};
    var userNameMap = {};
    for (var un = 1; un < usersData.length; un++) {
      userNameMap[String(usersData[un][0])] = { name: String(usersData[un][3] || ''), role: String(usersData[un][5] || '') };
    }
    for (var uj = 1; uj < ujianData.length; uj++) {
      var gId = String(ujianData[uj][1]);
      guruActivity[gId] = (guruActivity[gId] || 0) + 1;
    }
    for (var ha = 1; ha < hasilData.length; ha++) {
      var sId = String(hasilData[ha][1]);
      siswaActivity[sId] = (siswaActivity[sId] || 0) + 1;
    }
    var topGuru = '', topGuruCount = 0;
    for (var g in guruActivity) { if (guruActivity[g] > topGuruCount) { topGuru = g; topGuruCount = guruActivity[g]; } }
    var topSiswa = '', topSiswaCount = 0;
    for (var sv in siswaActivity) { if (siswaActivity[sv] > topSiswaCount) { topSiswa = sv; topSiswaCount = siswaActivity[sv]; } }

    return {
      success: true,
      data: {
        participation: { labels: participationLabels, values: participationValues },
        subjectScores: { labels: subjectLabels, values: subjectAvgs },
        passFail: { pass: passCount, fail: failCount },
        topGuru: { name: userNameMap[topGuru] ? userNameMap[topGuru].name : '-', count: topGuruCount },
        topSiswa: { name: userNameMap[topSiswa] ? userNameMap[topSiswa].name : '-', count: topSiswaCount }
      }
    };
  } catch (error) {
    Logger.log('Error in getChartData: ' + error.toString());
    return { success: false, message: 'Gagal memuat data chart.' };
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
      logs.push({ id: String(row[0]), userId: String(row[1] || ''), userName: String(userMap[row[1]] || 'Unknown'), actionType: String(row[2] || ''), entityType: String(row[3] || ''), entityId: String(row[4] || ''), details: String(row[5] || ''), timestamp: row[7] ? String(row[7]) : '' });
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
    var session = validateSession(sessionId);
    logActivity(session.userId, ACTION_TYPES.CREATE, 'BACKUP', '', { backupName: backupName });
    return { success: true, url: backup.getUrl(), message: 'Backup berhasil dibuat. Untuk restore, buka backup → copy semua sheet kembali ke spreadsheet utama, atau gunakan Version History di Google Sheets.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat membuat backup.' };
  }
}

function exportStatisticsToPDF(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.ADMIN);
    if (!auth.authorized) return { success: false, message: auth.message };
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var usersData = ss.getSheetByName(SHEET_NAMES.USERS).getDataRange().getValues();
    var soalData = ss.getSheetByName(SHEET_NAMES.SOAL).getDataRange().getValues();
    var ujianData = ss.getSheetByName(SHEET_NAMES.UJIAN).getDataRange().getValues();
    var hasilData = ss.getSheetByName(SHEET_NAMES.HASIL).getDataRange().getValues();
    var roleCounts = { Admin: 0, Guru: 0, Pengawas: 0, Siswa: 0 };
    for (var i = 1; i < usersData.length; i++) {
      if (roleCounts[usersData[i][5]] !== undefined) roleCounts[usersData[i][5]]++;
    }
    var passCount = 0, failCount = 0, totalPct = 0;
    for (var j = 1; j < hasilData.length; j++) {
      if (hasilData[j][9]) {
        totalPct += Number(hasilData[j][5]) || 0;
        if (String(hasilData[j][6]) === 'Pass') passCount++; else failCount++;
      }
    }
    var totalExams = passCount + failCount;
    var avgPct = totalExams > 0 ? Math.round(totalPct / totalExams * 100) / 100 : 0;
    var html = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Laporan Statistik</title>' +
      '<style>body{font-family:Arial,sans-serif;padding:40px;color:#333}h1{color:#6C63FF;border-bottom:3px solid #6C63FF;padding-bottom:12px}' +
      'table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #ddd;padding:10px;text-align:left}' +
      'th{background:#6C63FF;color:#fff}.section{margin:24px 0}.badge{display:inline-block;padding:4px 12px;border-radius:12px;font-size:0.85rem}' +
      '.pass{background:#d4edda;color:#155724}.fail{background:#f8d7da;color:#721c24}</style></head><body>' +
      '<h1>📊 Laporan Statistik Smart Quiz System</h1>' +
      '<p>Tanggal: ' + new Date().toLocaleDateString('id-ID', {weekday:'long',year:'numeric',month:'long',day:'numeric'}) + '</p>' +
      '<div class="section"><h2>Ringkasan</h2><table><tr><th>Metrik</th><th>Jumlah</th></tr>' +
      '<tr><td>Total Users</td><td>' + (usersData.length - 1) + '</td></tr>' +
      '<tr><td>Total Soal</td><td>' + (soalData.length - 1) + '</td></tr>' +
      '<tr><td>Total Ujian</td><td>' + (ujianData.length - 1) + '</td></tr>' +
      '<tr><td>Total Pengerjaan</td><td>' + totalExams + '</td></tr>' +
      '<tr><td>Rata-rata Score</td><td>' + avgPct + '%</td></tr>' +
      '<tr><td>Lulus</td><td><span class="badge pass">' + passCount + '</span></td></tr>' +
      '<tr><td>Tidak Lulus</td><td><span class="badge fail">' + failCount + '</span></td></tr></table></div>' +
      '<div class="section"><h2>User per Role</h2><table><tr><th>Role</th><th>Jumlah</th></tr>' +
      '<tr><td>Admin</td><td>' + roleCounts.Admin + '</td></tr>' +
      '<tr><td>Guru</td><td>' + roleCounts.Guru + '</td></tr>' +
      '<tr><td>Pengawas</td><td>' + roleCounts.Pengawas + '</td></tr>' +
      '<tr><td>Siswa</td><td>' + roleCounts.Siswa + '</td></tr></table></div>' +
      '<div class="section"><h2>Hasil per Ujian</h2><table><tr><th>Ujian</th><th>Peserta</th><th>Rata-rata</th><th>Lulus</th><th>Gagal</th></tr>';
    // Per-ujian stats
    var ujianMap = {};
    for (var uj = 1; uj < ujianData.length; uj++) { ujianMap[String(ujianData[uj][0])] = String(ujianData[uj][2] || 'Ujian'); }
    var ujianStats = {};
    for (var h = 1; h < hasilData.length; h++) {
      if (!hasilData[h][9]) continue;
      var uid = String(hasilData[h][2]);
      if (!ujianStats[uid]) ujianStats[uid] = { total: 0, sum: 0, pass: 0, fail: 0 };
      ujianStats[uid].total++;
      ujianStats[uid].sum += Number(hasilData[h][5]) || 0;
      if (String(hasilData[h][6]) === 'Pass') ujianStats[uid].pass++; else ujianStats[uid].fail++;
    }
    for (var us in ujianStats) {
      var st = ujianStats[us];
      html += '<tr><td>' + (ujianMap[us] || us) + '</td><td>' + st.total + '</td><td>' + Math.round(st.sum / st.total) + '%</td><td>' + st.pass + '</td><td>' + st.fail + '</td></tr>';
    }
    html += '</table></div><p style="margin-top:40px;font-size:0.85rem;color:#888">Generated by Smart Quiz System</p></body></html>';
    return { success: true, html: html };
  } catch (error) {
    Logger.log('Error in exportStatisticsToPDF: ' + error.toString());
    return { success: false, message: 'Gagal membuat laporan.' };
  }
}
