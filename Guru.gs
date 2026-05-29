/**
 * Guru Module - Guru.gs
 * Soal CRUD, Ujian management, Results viewing
 */

// ============================================================================
// SOAL MANAGEMENT
// ============================================================================

function createSoal(sessionId, soalData) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var required = ['questionText','optionA','optionB','optionC','optionD','correctAnswer','subject','difficultyLevel','points'];
    for (var r = 0; r < required.length; r++) {
      if (!soalData[required[r]]) return { success: false, message: required[r] + ' harus diisi.' };
    }
    var validAnswers = ['A','B','C','D','E'];
    if (validAnswers.indexOf(String(soalData.correctAnswer).toUpperCase()) === -1) {
      return { success: false, message: 'Jawaban benar harus A, B, C, D, atau E.' };
    }
    var soalSheet = getSheetByName(SHEET_NAMES.SOAL);
    var soalId = getNextId(SHEET_NAMES.SOAL);
    var now = new Date().toISOString();
    soalSheet.appendRow([
      soalId, session.userId, soalData.questionText,
      soalData.optionA, soalData.optionB, soalData.optionC, soalData.optionD, soalData.optionE || '',
      String(soalData.correctAnswer).toUpperCase(), soalData.subject,
      soalData.difficultyLevel, Number(soalData.points) || 10, now, now
    ]);
    logActivity(session.userId, ACTION_TYPES.CREATE, ENTITY_TYPES.SOAL, soalId, { subject: soalData.subject });
    return { success: true, message: 'Soal berhasil dibuat.', soalId: soalId };
  } catch (error) {
    Logger.log('Error in createSoal: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat membuat soal.' };
  }
}

function updateSoal(sessionId, soalId, soalData) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var soalSheet = getSheetByName(SHEET_NAMES.SOAL);
    var result = findRowById(soalSheet, soalId);
    if (!result.found) return { success: false, message: 'Soal tidak ditemukan.' };
    if (result.data[1] !== session.userId) return { success: false, message: 'Anda tidak dapat mengedit soal guru lain.' };
    var now = new Date().toISOString();
    var d = result.data;
    var updatedRow = [
      soalId, session.userId,
      soalData.questionText || d[2], soalData.optionA || d[3], soalData.optionB || d[4],
      soalData.optionC || d[5], soalData.optionD || d[6], soalData.optionE || d[7],
      soalData.correctAnswer ? String(soalData.correctAnswer).toUpperCase() : d[8],
      soalData.subject || d[9], soalData.difficultyLevel || d[10],
      soalData.points !== undefined ? Number(soalData.points) : d[11], d[12], now
    ];
    updateRow(soalSheet, result.rowIndex, updatedRow);
    return { success: true, message: 'Soal berhasil diupdate.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat mengupdate soal.' };
  }
}

function deleteSoal(sessionId, soalId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var soalSheet = getSheetByName(SHEET_NAMES.SOAL);
    var result = findRowById(soalSheet, soalId);
    if (!result.found) return { success: false, message: 'Soal tidak ditemukan.' };
    if (result.data[1] !== session.userId) return { success: false, message: 'Anda tidak dapat menghapus soal guru lain.' };
    deleteRow(soalSheet, result.rowIndex);
    return { success: true, message: 'Soal berhasil dihapus.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat menghapus soal.' };
  }
}

function getSoalByGuru(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var session = validateSession(sessionId);
    var soalSheet = getSheetByName(SHEET_NAMES.SOAL);
    var allData = soalSheet.getDataRange().getValues();
    var soalList = [];
    for (var i = 1; i < allData.length; i++) {
      var row = allData[i];
      if (row[1] !== session.userId) continue;
      soalList.push({
        id: row[0], questionText: row[2], optionA: row[3], optionB: row[4],
        optionC: row[5], optionD: row[6], optionE: row[7], correctAnswer: row[8],
        subject: row[9], difficultyLevel: row[10], points: row[11], createdAt: row[12]
      });
    }
    return { success: true, data: soalList };
  } catch (error) {
    return { success: false, data: [] };
  }
}

function importSoalFromCSV(sessionId, csvText) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var lines = csvText.split('\n');
    var soalSheet = getSheetByName(SHEET_NAMES.SOAL);
    var imported = 0;
    var now = new Date().toISOString();
    for (var i = 1; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var cols = line.split(',');
      if (cols.length < 9) continue;
      var soalId = getNextId(SHEET_NAMES.SOAL);
      soalSheet.appendRow([
        soalId, session.userId, cols[0].trim(),
        cols[1].trim(), cols[2].trim(), cols[3].trim(), cols[4].trim(), cols[5] ? cols[5].trim() : '',
        cols[6].trim().toUpperCase(), cols[7] ? cols[7].trim() : 'Umum',
        cols[8] ? cols[8].trim() : 'Medium', cols[9] ? Number(cols[9]) : 10, now, now
      ]);
      imported++;
    }
    return { success: true, message: imported + ' soal berhasil diimport.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat import: ' + error.toString() };
  }
}

// ============================================================================
// UJIAN MANAGEMENT
// ============================================================================

function createUjian(sessionId, ujianData) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    if (!ujianData.title) return { success: false, message: 'Judul ujian harus diisi.' };
    if (!ujianData.durationMinutes || ujianData.durationMinutes < 1) return { success: false, message: 'Durasi minimal 1 menit.' };
    if (!ujianData.soalIds || ujianData.soalIds.length === 0) return { success: false, message: 'Pilih minimal 1 soal.' };
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianId = getNextId(SHEET_NAMES.UJIAN);
    var now = new Date().toISOString();
    var soalIdsStr = Array.isArray(ujianData.soalIds) ? ujianData.soalIds.join(',') : ujianData.soalIds;
    ujianSheet.appendRow([
      ujianId, session.userId, ujianData.title, ujianData.description || '',
      ujianData.startDatetime || '', ujianData.endDatetime || '',
      Number(ujianData.durationMinutes), Number(ujianData.passingScorePercentage) || 60,
      soalIdsStr, ujianData.randomOrder ? 'TRUE' : 'FALSE',
      ujianData.antiCheatEnabled ? 'TRUE' : 'FALSE', now, now
    ]);
    logActivity(session.userId, ACTION_TYPES.CREATE, ENTITY_TYPES.UJIAN, ujianId, { title: ujianData.title });
    return { success: true, message: 'Ujian berhasil dibuat.', ujianId: ujianId };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat membuat ujian.' };
  }
}

function updateUjian(sessionId, ujianId, ujianData) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var result = findRowById(ujianSheet, ujianId);
    if (!result.found) return { success: false, message: 'Ujian tidak ditemukan.' };
    if (result.data[1] !== session.userId) return { success: false, message: 'Anda tidak dapat mengedit ujian guru lain.' };
    var d = result.data;
    var now = new Date().toISOString();
    var soalIdsStr = ujianData.soalIds ? (Array.isArray(ujianData.soalIds) ? ujianData.soalIds.join(',') : ujianData.soalIds) : d[8];
    var updatedRow = [
      ujianId, session.userId, ujianData.title || d[2], ujianData.description || d[3],
      ujianData.startDatetime || d[4], ujianData.endDatetime || d[5],
      ujianData.durationMinutes ? Number(ujianData.durationMinutes) : d[6],
      ujianData.passingScorePercentage !== undefined ? Number(ujianData.passingScorePercentage) : d[7],
      soalIdsStr, ujianData.randomOrder !== undefined ? (ujianData.randomOrder ? 'TRUE' : 'FALSE') : d[9],
      ujianData.antiCheatEnabled !== undefined ? (ujianData.antiCheatEnabled ? 'TRUE' : 'FALSE') : d[10],
      d[11], now
    ];
    updateRow(ujianSheet, result.rowIndex, updatedRow);
    return { success: true, message: 'Ujian berhasil diupdate.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan.' };
  }
}

function deleteUjian(sessionId, ujianId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var result = findRowById(ujianSheet, ujianId);
    if (!result.found) return { success: false, message: 'Ujian tidak ditemukan.' };
    if (result.data[1] !== session.userId) return { success: false, message: 'Anda tidak dapat menghapus ujian guru lain.' };
    deleteRow(ujianSheet, result.rowIndex);
    return { success: true, message: 'Ujian berhasil dihapus.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan.' };
  }
}

function getUjianByGuru(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var session = validateSession(sessionId);
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var allData = ujianSheet.getDataRange().getValues();
    var ujianList = [];
    for (var i = 1; i < allData.length; i++) {
      var row = allData[i];
      if (row[1] !== session.userId) continue;
      var soalIds = row[8] ? String(row[8]).split(',') : [];
      ujianList.push({
        id: row[0], title: row[2], description: row[3],
        startDatetime: row[4], endDatetime: row[5],
        durationMinutes: row[6], passingScorePercentage: row[7],
        soalIds: soalIds, soalCount: soalIds.length,
        randomOrder: row[9] === 'TRUE' || row[9] === true,
        antiCheatEnabled: row[10] === 'TRUE' || row[10] === true,
        createdAt: row[11]
      });
    }
    return { success: true, data: ujianList };
  } catch (error) {
    return { success: false, data: [] };
  }
}

// ============================================================================
// RESULTS
// ============================================================================

function getHasilByUjian(sessionId, ujianId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var hasilData = hasilSheet.getDataRange().getValues();
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var usersData = usersSheet.getDataRange().getValues();
    var userMap = {};
    for (var i = 1; i < usersData.length; i++) { userMap[usersData[i][0]] = { name: usersData[i][3], username: usersData[i][1] }; }
    var results = [];
    var totalScore = 0, highest = 0, lowest = 999;
    for (var j = 1; j < hasilData.length; j++) {
      var row = hasilData[j];
      if (String(row[2]) !== String(ujianId)) continue;
      var user = userMap[row[1]] || { name: 'Unknown', username: '-' };
      var pct = Number(row[5]) || 0;
      totalScore += pct;
      if (pct > highest) highest = pct;
      if (pct < lowest) lowest = pct;
      results.push({
        id: row[0], siswaName: user.name, siswaUsername: user.username,
        score: row[4], percentage: pct, passFailStatus: row[6],
        violationCount: row[7], submitTime: row[9], answersJson: row[3]
      });
    }
    var avg = results.length > 0 ? Math.round(totalScore / results.length * 100) / 100 : 0;
    if (lowest === 999) lowest = 0;
    var passCount = 0;
    for (var k = 0; k < results.length; k++) { if (results[k].passFailStatus === PASS_FAIL_STATUS.PASS) passCount++; }
    return {
      success: true, data: results,
      stats: { average: avg, highest: highest, lowest: lowest, total: results.length, passCount: passCount, failCount: results.length - passCount }
    };
  } catch (error) {
    return { success: false, data: [], stats: {} };
  }
}

function exportHasilToExcel(sessionId, ujianId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var hasilData = getSheetByName(SHEET_NAMES.HASIL).getDataRange().getValues();
    var usersData = getSheetByName(SHEET_NAMES.USERS).getDataRange().getValues();
    var userMap = {};
    for (var i = 1; i < usersData.length; i++) { userMap[usersData[i][0]] = { name: usersData[i][3], username: usersData[i][1] }; }
    var exportSS = SpreadsheetApp.create('Export_Hasil_Ujian_' + new Date().toISOString().split('T')[0]);
    var sheet = exportSS.getActiveSheet();
    sheet.appendRow(['Nama Siswa', 'Username', 'Score', 'Persentase', 'Status', 'Pelanggaran', 'Waktu Submit']);
    for (var j = 1; j < hasilData.length; j++) {
      var row = hasilData[j];
      if (ujianId && String(row[2]) !== String(ujianId)) continue;
      var user = userMap[row[1]] || { name: 'Unknown', username: '-' };
      sheet.appendRow([user.name, user.username, row[4], row[5], row[6], row[7], row[9]]);
    }
    return { success: true, url: exportSS.getUrl(), message: 'Export berhasil.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat export.' };
  }
}
