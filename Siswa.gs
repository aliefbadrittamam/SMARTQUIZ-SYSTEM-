/**
 * Siswa Module - Siswa.gs
 * Quiz engine, answer management, violations
 */

function getAvailableUjian(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.SISWA);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var session = validateSession(sessionId);
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianData = ujianSheet.getDataRange().getValues();
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var hasilData = hasilSheet.getDataRange().getValues();
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var usersData = usersSheet.getDataRange().getValues();
    var guruMap = {};
    for (var u = 1; u < usersData.length; u++) { guruMap[usersData[u][0]] = usersData[u][3]; }
    var completedMap = {};
    var inProgressMap = {};
    for (var h = 1; h < hasilData.length; h++) {
      if (hasilData[h][1] === session.userId) {
        var key = String(hasilData[h][2]);
        if (hasilData[h][9]) { completedMap[key] = true; }
        else { inProgressMap[key] = hasilData[h][0]; }
      }
    }
    var now = new Date();
    var ujianList = [];
    for (var i = 1; i < ujianData.length; i++) {
      var row = ujianData[i];
      var ujianId = String(row[0]);
      var soalIds = row[8] ? String(row[8]).split(',') : [];
      var status = 'available';
      var hasilId = null;
      if (completedMap[ujianId]) { status = 'completed'; }
      else if (inProgressMap[ujianId]) { status = 'in_progress'; hasilId = inProgressMap[ujianId]; }
      else {
        if (row[5]) {
          var endDate = new Date(row[5]);
          if (now > endDate) status = 'expired';
        }
        if (row[4]) {
          var startDate = new Date(row[4]);
          if (now < startDate) status = 'not_started';
        }
      }
      ujianList.push({
        id: ujianId, title: row[2], description: row[3],
        startDatetime: row[4], endDatetime: row[5],
        durationMinutes: row[6], passingScorePercentage: row[7],
        soalCount: soalIds.length, guruName: guruMap[row[1]] || 'Guru',
        antiCheatEnabled: row[10] === 'TRUE' || row[10] === true,
        status: status, hasilId: hasilId
      });
    }
    return { success: true, data: ujianList };
  } catch (error) {
    Logger.log('Error in getAvailableUjian: ' + error.toString());
    return { success: false, data: [] };
  }
}

function startUjian(sessionId, ujianId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.SISWA);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianResult = findRowById(ujianSheet, ujianId);
    if (!ujianResult.found) return { success: false, message: 'Ujian tidak ditemukan.' };
    var ujianRow = ujianResult.data;
    // Check if already completed
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var hasilData = hasilSheet.getDataRange().getValues();
    for (var h = 1; h < hasilData.length; h++) {
      if (hasilData[h][1] === session.userId && String(hasilData[h][2]) === String(ujianId)) {
        if (hasilData[h][9]) return { success: false, message: 'Anda sudah menyelesaikan ujian ini.' };
        // Resume existing
        var existingSoalIds = String(ujianRow[8]).split(',');
        var soalList = getSoalByIds(existingSoalIds);
        return {
          success: true, message: 'Melanjutkan ujian.',
          data: {
            hasilId: hasilData[h][0], ujianTitle: ujianRow[2],
            durationMinutes: ujianRow[6], passingScore: ujianRow[7],
            antiCheatEnabled: ujianRow[10] === 'TRUE' || ujianRow[10] === true,
            soalList: soalList, startTime: hasilData[h][8],
            savedAnswers: hasilData[h][3] ? JSON.parse(hasilData[h][3]) : {}
          }
        };
      }
    }
    // Create new hasil entry
    var hasilId = getNextId(SHEET_NAMES.HASIL);
    var now = new Date().toISOString();
    hasilSheet.appendRow([hasilId, session.userId, ujianId, '{}', 0, 0, '', 0, now, '', now]);
    var soalIds = String(ujianRow[8]).split(',');
    var soalList2 = getSoalByIds(soalIds);
    if (ujianRow[9] === 'TRUE' || ujianRow[9] === true) { soalList2 = shuffleArray(soalList2); }
    return {
      success: true, message: 'Ujian dimulai.',
      data: {
        hasilId: hasilId, ujianTitle: ujianRow[2],
        durationMinutes: ujianRow[6], passingScore: ujianRow[7],
        antiCheatEnabled: ujianRow[10] === 'TRUE' || ujianRow[10] === true,
        soalList: soalList2, startTime: now, savedAnswers: {}
      }
    };
  } catch (error) {
    Logger.log('Error in startUjian: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat memulai ujian.' };
  }
}

function getSoalByIds(soalIds) {
  var soalSheet = getSheetByName(SHEET_NAMES.SOAL);
  var allData = soalSheet.getDataRange().getValues();
  var soalList = [];
  for (var i = 1; i < allData.length; i++) {
    var row = allData[i];
    if (soalIds.indexOf(String(row[0])) !== -1) {
      soalList.push({
        id: row[0], questionText: row[2],
        optionA: row[3], optionB: row[4], optionC: row[5], optionD: row[6], optionE: row[7],
        correct_answer: row[8], points: row[11]
      });
    }
  }
  return soalList;
}

function shuffleArray(arr) {
  var array = arr.slice();
  for (var i = array.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
  return array;
}

function saveAnswer(sessionId, hasilId, soalId, answer) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.SISWA);
    if (!auth.authorized) return { success: false };
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var result = findRowById(hasilSheet, hasilId);
    if (!result.found) return { success: false };
    var answers = {};
    try { answers = result.data[3] ? JSON.parse(result.data[3]) : {}; } catch (e) { answers = {}; }
    answers[soalId] = answer;
    hasilSheet.getRange(result.rowIndex, 4).setValue(JSON.stringify(answers));
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

function submitUjian(sessionId, hasilId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.SISWA);
    if (!auth.authorized) return { success: false, message: auth.message };
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var result = findRowById(hasilSheet, hasilId);
    if (!result.found) return { success: false, message: 'Hasil tidak ditemukan.' };
    if (result.data[9]) return { success: false, message: 'Ujian sudah disubmit.' };
    var answers = {};
    try { answers = result.data[3] ? JSON.parse(result.data[3]) : {}; } catch (e) { answers = {}; }
    var ujianId = result.data[2];
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianResult = findRowById(ujianSheet, ujianId);
    if (!ujianResult.found) return { success: false, message: 'Ujian tidak ditemukan.' };
    var soalIds = String(ujianResult.data[8]).split(',');
    var passingScore = Number(ujianResult.data[7]) || 60;
    var soalList = getSoalByIds(soalIds);
    var scoreResult = calculateScore(answers, soalList, passingScore);
    var now = new Date().toISOString();
    var updatedRow = [
      hasilId, result.data[1], ujianId, JSON.stringify(answers),
      scoreResult.totalScore, Math.round(scoreResult.percentage * 100) / 100,
      scoreResult.passFailStatus, result.data[7] || 0,
      result.data[8], now, result.data[10]
    ];
    updateRow(hasilSheet, result.rowIndex, updatedRow);
    return {
      success: true, message: 'Ujian berhasil disubmit.',
      data: {
        score: scoreResult.totalScore, percentage: Math.round(scoreResult.percentage * 100) / 100,
        passFailStatus: scoreResult.passFailStatus, totalPossible: scoreResult.totalPossible
      }
    };
  } catch (error) {
    Logger.log('Error in submitUjian: ' + error.toString());
    return { success: false, message: 'Terjadi kesalahan saat submit.' };
  }
}

function logViolation(sessionId, hasilId, violationType) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.SISWA);
    if (!auth.authorized) return { success: false, warningCount: 0 };
    var session = validateSession(sessionId);
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var result = findRowById(hasilSheet, hasilId);
    if (!result.found) return { success: false, warningCount: 0 };
    var currentWarnings = Number(result.data[7]) || 0;
    currentWarnings++;
    hasilSheet.getRange(result.rowIndex, 8).setValue(currentWarnings);
    logActivity(session.userId, ACTION_TYPES.VIOLATION, ENTITY_TYPES.HASIL, hasilId, { violationType: violationType, warningCount: currentWarnings });
    var shouldTerminate = currentWarnings >= VALIDATION.MAX_WARNINGS;
    if (shouldTerminate) {
      submitUjian(sessionId, hasilId);
    }
    return { success: true, warningCount: currentWarnings, shouldTerminate: shouldTerminate };
  } catch (error) {
    return { success: false, warningCount: 0 };
  }
}

function getHasilSiswa(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.SISWA);
    if (!auth.authorized) return { success: false, data: [] };
    var session = validateSession(sessionId);
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var hasilData = hasilSheet.getDataRange().getValues();
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianData = ujianSheet.getDataRange().getValues();
    var ujianMap = {};
    for (var j = 1; j < ujianData.length; j++) { ujianMap[ujianData[j][0]] = ujianData[j][2]; }
    var results = [];
    for (var i = 1; i < hasilData.length; i++) {
      var row = hasilData[i];
      if (row[1] !== session.userId || !row[9]) continue;
      results.push({
        id: row[0], ujianTitle: ujianMap[row[2]] || 'Ujian',
        score: row[4], percentage: row[5], passFailStatus: row[6],
        violationCount: row[7], submitTime: row[9]
      });
    }
    return { success: true, data: results };
  } catch (error) {
    return { success: false, data: [] };
  }
}
