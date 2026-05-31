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
    if (String(result.data[1]) !== String(session.userId)) return { success: false, message: 'Anda tidak dapat mengedit soal guru lain.' };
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
    if (String(result.data[1]) !== String(session.userId)) return { success: false, message: 'Anda tidak dapat menghapus soal guru lain.' };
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
      if (String(row[1]) !== String(session.userId)) continue;
      soalList.push({
        id: String(row[0]), questionText: String(row[2] || ''), optionA: String(row[3] || ''), optionB: String(row[4] || ''),
        optionC: String(row[5] || ''), optionD: String(row[6] || ''), optionE: String(row[7] || ''), correctAnswer: String(row[8] || ''),
        subject: String(row[9] || ''), difficultyLevel: String(row[10] || ''), points: Number(row[11]) || 10, createdAt: row[12] ? String(row[12]) : ''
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
    // Build existing question set for duplicate detection
    var existingData = soalSheet.getDataRange().getValues();
    var existingQuestions = {};
    for (var e = 1; e < existingData.length; e++) {
      existingQuestions[String(existingData[e][2]).trim().toLowerCase()] = true;
    }
    var imported = 0;
    var skipped = 0;
    var now = new Date().toISOString();
    for (var i = 1; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var cols = line.split(',');
      if (cols.length < 9) continue;
      // Duplicate detection: skip if question text already exists
      var qText = cols[0].trim();
      if (existingQuestions[qText.toLowerCase()]) {
        skipped++;
        continue;
      }
      existingQuestions[qText.toLowerCase()] = true;
      var soalId = getNextId(SHEET_NAMES.SOAL);
      soalSheet.appendRow([
        soalId, session.userId, qText,
        cols[1].trim(), cols[2].trim(), cols[3].trim(), cols[4].trim(), cols[5] ? cols[5].trim() : '',
        cols[6].trim().toUpperCase(), cols[7] ? cols[7].trim() : 'Umum',
        cols[8] ? cols[8].trim() : 'Medium', cols[9] ? Number(cols[9]) : 10, now, now
      ]);
      imported++;
    }
    var msg = imported + ' soal berhasil diimport.';
    if (skipped > 0) msg += ' ' + skipped + ' soal duplikat dilewati.';
    return { success: true, message: msg };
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
    var dur = Number(ujianData.durationMinutes);
    if (!dur || dur < VALIDATION.MIN_DURATION_MINUTES || dur > VALIDATION.MAX_DURATION_MINUTES) {
      return { success: false, message: 'Durasi harus antara ' + VALIDATION.MIN_DURATION_MINUTES + ' - ' + VALIDATION.MAX_DURATION_MINUTES + ' menit.' };
    }
    if (!ujianData.soalIds || ujianData.soalIds.length === 0) return { success: false, message: 'Pilih minimal 1 soal.' };
    // Date validation: start must be before end
    if (ujianData.startDatetime && ujianData.endDatetime) {
      var startDt = new Date(ujianData.startDatetime);
      var endDt = new Date(ujianData.endDatetime);
      if (startDt >= endDt) return { success: false, message: 'Waktu mulai harus sebelum waktu selesai.' };
    }
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianId = getNextId(SHEET_NAMES.UJIAN);
    var now = new Date().toISOString();
    var soalIdsStr = Array.isArray(ujianData.soalIds) ? ujianData.soalIds.join(',') : ujianData.soalIds;
    ujianSheet.appendRow([
      ujianId, session.userId, ujianData.title, ujianData.description || '',
      ujianData.startDatetime || '', ujianData.endDatetime || '',
      dur, Number(ujianData.passingScorePercentage) || 60,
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
    if (String(result.data[1]) !== String(session.userId)) return { success: false, message: 'Anda tidak dapat mengedit ujian guru lain.' };
    var d = result.data;
    // Prevent modification after start datetime
    if (d[4]) {
      var existingStart = new Date(d[4]);
      if (new Date() >= existingStart) {
        return { success: false, message: 'Ujian sudah melewati waktu mulai dan tidak dapat diubah.' };
      }
    }
    // Validate dates if provided
    var newStart = ujianData.startDatetime || d[4];
    var newEnd = ujianData.endDatetime || d[5];
    if (newStart && newEnd) {
      if (new Date(newStart) >= new Date(newEnd)) {
        return { success: false, message: 'Waktu mulai harus sebelum waktu selesai.' };
      }
    }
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
    if (String(result.data[1]) !== String(session.userId)) return { success: false, message: 'Anda tidak dapat menghapus ujian guru lain.' };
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
      if (String(row[1]) !== String(session.userId)) continue;
      var soalIds = row[8] ? String(row[8]).split(',') : [];
      ujianList.push({
        id: String(row[0]), title: String(row[2] || ''), description: String(row[3] || ''),
        startDatetime: row[4] ? String(row[4]) : '', endDatetime: row[5] ? String(row[5]) : '',
        durationMinutes: Number(row[6]) || 0, passingScorePercentage: Number(row[7]) || 60,
        soalIds: soalIds, soalCount: soalIds.length,
        randomOrder: row[9] === 'TRUE' || row[9] === true,
        antiCheatEnabled: row[10] === 'TRUE' || row[10] === true,
        createdAt: row[11] ? String(row[11]) : ''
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
        id: String(row[0]), siswaName: String(user.name), siswaUsername: String(user.username),
        score: Number(row[4]) || 0, percentage: pct, passFailStatus: String(row[6] || ''),
        violationCount: Number(row[7]) || 0, submitTime: row[9] ? String(row[9]) : '', answersJson: String(row[3] || '{}')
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

function getDetailedAnswers(sessionId, hasilId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.GURU);
    if (!auth.authorized) return { success: false, message: auth.message };
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var hasilSheet = ss.getSheetByName(SHEET_NAMES.HASIL);
    var result = findRowById(hasilSheet, hasilId);
    if (!result.found) return { success: false, message: 'Hasil tidak ditemukan.' };
    var hasilRow = result.data;
    // Get ujian
    var ujianData = ss.getSheetByName(SHEET_NAMES.UJIAN).getDataRange().getValues();
    var ujianTitle = '';
    var soalIds = [];
    for (var u = 1; u < ujianData.length; u++) {
      if (String(ujianData[u][0]) === String(hasilRow[2])) {
        ujianTitle = String(ujianData[u][2] || '');
        soalIds = ujianData[u][8] ? String(ujianData[u][8]).split(',') : [];
        break;
      }
    }
    // Get siswa name
    var usersData = ss.getSheetByName(SHEET_NAMES.USERS).getDataRange().getValues();
    var siswaName = '';
    for (var ui = 1; ui < usersData.length; ui++) {
      if (String(usersData[ui][0]) === String(hasilRow[1])) {
        siswaName = String(usersData[ui][3] || '');
        break;
      }
    }
    // Get soal data
    var soalData = ss.getSheetByName(SHEET_NAMES.SOAL).getDataRange().getValues();
    var soalMap = {};
    for (var s = 1; s < soalData.length; s++) {
      soalMap[String(soalData[s][0])] = {
        questionText: String(soalData[s][2] || ''),
        optionA: String(soalData[s][3] || ''), optionB: String(soalData[s][4] || ''),
        optionC: String(soalData[s][5] || ''), optionD: String(soalData[s][6] || ''),
        optionE: String(soalData[s][7] || ''), correctAnswer: String(soalData[s][8] || '')
      };
    }
    var studentAnswers = {};
    try { studentAnswers = hasilRow[3] ? JSON.parse(hasilRow[3]) : {}; } catch (e) {}
    var details = [];
    for (var q = 0; q < soalIds.length; q++) {
      var sid = soalIds[q].trim();
      var soal = soalMap[sid];
      if (!soal) continue;
      var studentAns = String(studentAnswers[sid] || '');
      details.push({
        no: q + 1, questionText: soal.questionText,
        optionA: soal.optionA, optionB: soal.optionB, optionC: soal.optionC,
        optionD: soal.optionD, optionE: soal.optionE,
        studentAnswer: studentAns, correctAnswer: soal.correctAnswer,
        isCorrect: studentAns === soal.correctAnswer
      });
    }
    return {
      success: true, data: {
        siswaName: siswaName, ujianTitle: ujianTitle,
        score: Number(hasilRow[4]) || 0, percentage: Number(hasilRow[5]) || 0,
        passFailStatus: String(hasilRow[6] || ''), violationCount: Number(hasilRow[7]) || 0,
        details: details
      }
    };
  } catch (error) {
    Logger.log('Error in getDetailedAnswers: ' + error.toString());
    return { success: false, message: 'Gagal memuat detail jawaban.' };
  }
}
