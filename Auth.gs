/**
 * Authentication Module - Auth.gs
 * Handles user authentication, session management, and password security
 */

function hashPassword(password) {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }
  var passwordBytes = Utilities.newBlob(password).getBytes();
  var hashBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, passwordBytes);
  var hashHex = '';
  for (var i = 0; i < hashBytes.length; i++) {
    var b = hashBytes[i];
    var ub = b < 0 ? b + 256 : b;
    var hex = ub.toString(16);
    if (hex.length < 2) hex = '0' + hex;
    hashHex += hex;
  }
  return hashHex;
}

function createSession(userId, role) {
  var sessionId = Utilities.getUuid();
  var now = new Date().getTime();
  var expirationMs = SESSION_CONFIG.EXPIRATION_HOURS * 60 * 60 * 1000;
  var expiresAt = now + expirationMs;
  var sessionData = {
    userId: userId,
    role: role,
    createdAt: now,
    expiresAt: expiresAt
  };
  var userProperties = PropertiesService.getUserProperties();
  var sessionKey = SESSION_CONFIG.PROPERTY_KEY + '_' + sessionId;
  userProperties.setProperty(sessionKey, JSON.stringify(sessionData));
  invalidateExistingSessions(userId, sessionId);
  return { sessionId: sessionId, expiresAt: expiresAt };
}

function validateSession(sessionId) {
  if (!sessionId || typeof sessionId !== 'string') {
    return { valid: false, userId: null, role: null, message: 'Session ID is required' };
  }
  var userProperties = PropertiesService.getUserProperties();
  var sessionKey = SESSION_CONFIG.PROPERTY_KEY + '_' + sessionId;
  var sessionDataJson = userProperties.getProperty(sessionKey);
  if (!sessionDataJson) {
    return { valid: false, userId: null, role: null, message: 'Session not found' };
  }
  var sessionData = JSON.parse(sessionDataJson);
  var now = new Date().getTime();
  if (now > sessionData.expiresAt) {
    userProperties.deleteProperty(sessionKey);
    return { valid: false, userId: null, role: null, message: 'Session has expired' };
  }
  return { valid: true, userId: sessionData.userId, role: sessionData.role, message: 'Session is valid' };
}

function logout(sessionId) {
  if (!sessionId || typeof sessionId !== 'string') {
    return { success: false, message: 'Session ID is required' };
  }
  var session = validateSession(sessionId);
  var userProperties = PropertiesService.getUserProperties();
  var sessionKey = SESSION_CONFIG.PROPERTY_KEY + '_' + sessionId;
  userProperties.deleteProperty(sessionKey);
  if (session.valid && session.userId) {
    logActivity(session.userId, ACTION_TYPES.LOGOUT, null, null, { sessionId: sessionId });
  }
  return { success: true, message: 'Logged out successfully' };
}

function invalidateExistingSessions(userId, currentSessionId) {
  try {
    var userProperties = PropertiesService.getUserProperties();
    var allProperties = userProperties.getProperties();
    var prefix = SESSION_CONFIG.PROPERTY_KEY + '_';
    for (var key in allProperties) {
      if (key.indexOf(prefix) === 0) {
        try {
          var sessionData = JSON.parse(allProperties[key]);
          if (sessionData.userId === userId && key !== prefix + currentSessionId) {
            userProperties.deleteProperty(key);
          }
        } catch (e) {
          userProperties.deleteProperty(key);
        }
      }
    }
  } catch (error) {
    Logger.log('Error in invalidateExistingSessions: ' + error.toString());
  }
}

function login(username, password) {
  try {
    var usernameValidation = validateRequired(username, 'Username');
    if (!usernameValidation.valid) {
      return { success: false, role: null, message: usernameValidation.message, sessionId: null };
    }
    var passwordValidation = validateRequired(password, 'Password');
    if (!passwordValidation.valid) {
      return { success: false, role: null, message: passwordValidation.message, sessionId: null };
    }
    var usersSheet = getSheetByName(SHEET_NAMES.USERS);
    var data = usersSheet.getDataRange().getValues();
    var userRow = null;
    for (var i = 1; i < data.length; i++) {
      if (data[i][1] === username) {
        userRow = data[i];
        break;
      }
    }
    if (!userRow) {
      return { success: false, role: null, message: 'Username atau password salah', sessionId: null };
    }
    var userId = userRow[0];
    var storedPasswordHash = userRow[2];
    var fullName = userRow[3];
    var role = userRow[5];
    var providedPasswordHash = hashPassword(password);
    if (providedPasswordHash !== storedPasswordHash) {
      logActivity(userId, ACTION_TYPES.LOGIN, ENTITY_TYPES.USER, userId, { success: false, reason: 'Invalid password' });
      return { success: false, role: null, message: 'Username atau password salah', sessionId: null };
    }
    var session = createSession(userId, role);
    logActivity(userId, ACTION_TYPES.LOGIN, ENTITY_TYPES.USER, userId, { success: true, username: username, role: role });
    return { success: true, role: role, message: 'Login successful', sessionId: session.sessionId, userId: userId, fullName: fullName };
  } catch (error) {
    Logger.log('Error in login: ' + error.toString());
    return { success: false, role: null, message: 'Terjadi kesalahan saat login.', sessionId: null };
  }
}

function requireAuthentication(sessionId) {
  var session = validateSession(sessionId);
  if (!session.valid) {
    return { authenticated: false, userId: null, role: null, message: session.message };
  }
  return { authenticated: true, userId: session.userId, role: session.role, message: 'Authenticated' };
}

function checkAuthorization(sessionId, requiredRoles) {
  var auth = requireAuthentication(sessionId);
  if (!auth.authenticated) {
    return { authorized: false, message: 'Not authenticated: ' + auth.message };
  }
  var rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  if (rolesArray.indexOf(auth.role) !== -1) {
    return { authorized: true, message: 'Authorized' };
  }
  return { authorized: false, message: 'Anda tidak memiliki izin untuk mengakses halaman ini' };
}
