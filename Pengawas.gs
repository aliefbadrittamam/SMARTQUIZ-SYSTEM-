/**
 * Pengawas Module - Pengawas.gs
 * Real-time monitoring, exam termination
 */

function getActiveExams(sessionId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.PENGAWAS);
    if (!auth.authorized) return { success: false, data: [], message: auth.message };
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianData = ujianSheet.getDataRange().getValues();
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var hasilData = hasilSheet.getDataRange().getValues();
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var usersData = usersSheet.getDataRange().getValues();
    var guruMap = {};
    for (var u = 1; u < usersData.length; u++) { guruMap[usersData[u][0]] = usersData[u][3]; }
    // Find ujian with active participants (started but not submitted)
    var activeUjianIds = {};
    var activeParticipantCount = {};
    for (var h = 1; h < hasilData.length; h++) {
      var ujId = String(hasilData[h][2]);
      if (!hasilData[h][9]) {
        activeUjianIds[ujId] = true;
        activeParticipantCount[ujId] = (activeParticipantCount[ujId] || 0) + 1;
      }
    }
    var now = new Date();
    var activeExams = [];
    for (var i = 1; i < ujianData.length; i++) {
      var row = ujianData[i];
      var ujianId = String(row[0]);
      var soalIds = row[8] ? String(row[8]).split(',') : [];
      if (soalIds.length === 0) continue; // Skip exams with no soal
      
      var isActive = false;
      var reason = '';
      
      // Condition 1: Has active participants
      if (activeUjianIds[ujianId]) {
        isActive = true;
        reason = (activeParticipantCount[ujianId] || 0) + ' siswa aktif';
      }
      
      // Condition 2: Within schedule window (start <= now <= end)
      if (!isActive && row[4] && row[5]) {
        var startDt = new Date(row[4]);
        var endDt = new Date(row[5]);
        if (now >= startDt && now <= endDt) {
          isActive = true;
          reason = 'Dalam jadwal';
        }
      }
      
      // Condition 3: Has start datetime set and we're past it, but no end datetime
      if (!isActive && row[4] && !row[5]) {
        var startOnly = new Date(row[4]);
        if (now >= startOnly) {
          isActive = true;
          reason = 'Sudah dimulai';
        }
      }
      
      if (isActive) {
        activeExams.push({
          id: String(ujianId), title: String(row[2] || ''), guruName: String(guruMap[row[1]] || 'Guru'),
          durationMinutes: Number(row[6]) || 0, soalCount: soalIds.length,
          antiCheatEnabled: row[10] === 'TRUE' || row[10] === true,
          activeCount: activeParticipantCount[ujianId] || 0,
          statusInfo: reason
        });
      }
    }
    return { success: true, data: activeExams };
  } catch (error) {
    Logger.log('Error in getActiveExams: ' + error.toString());
    return { success: false, data: [] };
  }
}

function getMonitoringData(sessionId, ujianId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.PENGAWAS);
    if (!auth.authorized) return { success: false, message: auth.message };
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var hasilData = hasilSheet.getDataRange().getValues();
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var usersData = usersSheet.getDataRange().getValues();
    var userMap = {};
    for (var u = 1; u < usersData.length; u++) { userMap[String(usersData[u][0])] = { name: usersData[u][3], username: usersData[u][1] }; }
    var participants = [];
    for (var i = 1; i < hasilData.length; i++) {
      var row = hasilData[i];
      if (String(row[2]) !== String(ujianId)) continue;
      var user = userMap[String(row[1])] || { name: 'Unknown', username: '-' };
      var startTime = new Date(row[8]);
      var elapsed = Math.round((new Date() - startTime) / 60000);
      participants.push({
        hasilId: String(row[0]), siswaId: String(row[1] || ''), ujianId: String(row[2] || ''),
        siswaName: String(user.name), siswaUsername: String(user.username),
        warningCount: Number(row[7]) || 0, score: Number(row[4]) || 0,
        status: row[9] ? 'completed' : 'in_progress',
        elapsedMinutes: elapsed
      });
    }
    // Get recent violations
    var logSheet = getSheetByName(SHEET_NAMES.LOG_AKTIVITAS);
    var logData = logSheet.getDataRange().getValues();
    var recentViolations = [];
    var tenMinutesAgo = new Date().getTime() - 600000;
    for (var j = logData.length - 1; j >= 1 && recentViolations.length < 20; j--) {
      var logRow = logData[j];
      if (logRow[2] !== ACTION_TYPES.VIOLATION) continue;
      var logTime = new Date(logRow[7]).getTime();
      if (logTime < tenMinutesAgo) break;
      var details = {};
      try { details = JSON.parse(logRow[5]); } catch (e) {}
      var vUser = userMap[String(logRow[1])] || { name: 'Unknown' };
      recentViolations.push({
        userName: String(vUser.name), violationType: String(details.violationType || 'Unknown'),
        warningCount: Number(details.warningCount) || 0, timestamp: row[7] ? String(logRow[7]) : ''
      });
    }
    return { success: true, data: { participants: participants, recentViolations: recentViolations } };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan.' };
  }
}

function manuallyTerminateExam(sessionId, hasilId, reason) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.PENGAWAS);
    if (!auth.authorized) return { success: false, message: auth.message };
    var session = validateSession(sessionId);
    var hasilSheet = getSheetByName(SHEET_NAMES.HASIL);
    var result = findRowById(hasilSheet, hasilId);
    if (!result.found) return { success: false, message: 'Data ujian tidak ditemukan.' };
    if (result.data[9]) return { success: false, message: 'Ujian sudah selesai.' };
    // Calculate score and submit
    var answers = {};
    try { answers = result.data[3] ? JSON.parse(result.data[3]) : {}; } catch (e) {}
    var ujianSheet = getSheetByName(SHEET_NAMES.UJIAN);
    var ujianResult = findRowById(ujianSheet, result.data[2]);
    if (!ujianResult.found) return { success: false, message: 'Ujian tidak ditemukan.' };
    var soalIds = String(ujianResult.data[8]).split(',');
    var passingScore = Number(ujianResult.data[7]) || 60;
    var soalList = getSoalByIds(soalIds);
    var scoreResult = calculateScore(answers, soalList, passingScore);
    var now = new Date().toISOString();
    var updatedRow = [
      hasilId, result.data[1], result.data[2], JSON.stringify(answers),
      scoreResult.totalScore, Math.round(scoreResult.percentage * 100) / 100,
      scoreResult.passFailStatus, result.data[7] || 0,
      result.data[8], now, result.data[10]
    ];
    updateRow(hasilSheet, result.rowIndex, updatedRow);
    logActivity(session.userId, ACTION_TYPES.VIOLATION, ENTITY_TYPES.HASIL, hasilId, {
      violationType: VIOLATION_TYPES.MANUAL_TERMINATION,
      reason: reason || 'Terminasi oleh pengawas'
    });
    return { success: true, message: 'Ujian berhasil diterminasi.' };
  } catch (error) {
    return { success: false, message: 'Terjadi kesalahan saat terminasi.' };
  }
}

function getViolationHistory(sessionId, siswaId, ujianId) {
  try {
    var auth = checkAuthorization(sessionId, ROLES.PENGAWAS);
    if (!auth.authorized) return { success: false, data: [] };
    var logSheet = getSheetByName(SHEET_NAMES.LOG_AKTIVITAS);
    var logData = logSheet.getDataRange().getValues();
    var violations = [];
    for (var i = 1; i < logData.length; i++) {
      var row = logData[i];
      if (row[1] !== siswaId || row[2] !== ACTION_TYPES.VIOLATION) continue;
      var details = {};
      try { details = JSON.parse(row[5]); } catch (e) {}
      violations.push({ violationType: String(details.violationType || 'Unknown'), warningCount: Number(details.warningCount) || 0, timestamp: row[7] ? String(row[7]) : '' });
    }
    return { success: true, data: violations };
  } catch (error) {
    return { success: false, data: [] };
  }
}
