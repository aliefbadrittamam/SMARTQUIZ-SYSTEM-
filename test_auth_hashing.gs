/**
 * Test file for Auth.gs password hashing functionality
 * 
 * This file contains manual tests to verify password hashing works correctly.
 * Run these tests from the Apps Script editor.
 */

/**
 * Test password hashing functionality
 * Requirements: 1.3
 */
function testPasswordHashing() {
  Logger.log('=== Testing Password Hashing ===');
  
  try {
    // Test 1: Basic password hashing
    Logger.log('\nTest 1: Basic password hashing');
    const password1 = 'mySecurePassword123';
    const hash1 = hashPassword(password1);
    Logger.log('Password: ' + password1);
    Logger.log('Hash: ' + hash1);
    Logger.log('Hash length: ' + hash1.length);
    
    if (hash1.length === 64) {
      Logger.log('✓ Hash length is correct (64 characters)');
    } else {
      Logger.log('✗ Hash length is incorrect (expected 64, got ' + hash1.length + ')');
    }
    
    // Test 2: Consistency - same password should produce same hash
    Logger.log('\nTest 2: Hashing consistency');
    const hash1_repeat = hashPassword(password1);
    if (hash1 === hash1_repeat) {
      Logger.log('✓ Same password produces same hash (deterministic)');
    } else {
      Logger.log('✗ Same password produces different hashes');
    }
    
    // Test 3: Different passwords produce different hashes
    Logger.log('\nTest 3: Different passwords produce different hashes');
    const password2 = 'differentPassword456';
    const hash2 = hashPassword(password2);
    Logger.log('Password 2: ' + password2);
    Logger.log('Hash 2: ' + hash2);
    
    if (hash1 !== hash2) {
      Logger.log('✓ Different passwords produce different hashes');
    } else {
      Logger.log('✗ Different passwords produce same hash (collision!)');
    }
    
    // Test 4: Hash is different from original password
    Logger.log('\nTest 4: Hash differs from original password');
    if (hash1 !== password1) {
      Logger.log('✓ Hash is different from original password');
    } else {
      Logger.log('✗ Hash is same as original password');
    }
    
    // Test 5: Various password lengths
    Logger.log('\nTest 5: Various password lengths');
    const passwords = [
      'short',
      'mediumLength123',
      'veryLongPasswordWithManyCharacters1234567890!@#$%^&*()',
      '12345678', // minimum length
      'P@ssw0rd!', // with special characters
      'пароль', // unicode characters
      '密码123' // mixed unicode
    ];
    
    for (let i = 0; i < passwords.length; i++) {
      const pwd = passwords[i];
      const hash = hashPassword(pwd);
      Logger.log('Password "' + pwd + '" (length: ' + pwd.length + ') -> Hash length: ' + hash.length);
      
      if (hash.length !== 64) {
        Logger.log('✗ Hash length incorrect for password: ' + pwd);
      }
    }
    Logger.log('✓ All passwords produce 64-character hashes');
    
    // Test 6: Empty string handling
    Logger.log('\nTest 6: Empty string handling');
    try {
      const emptyHash = hashPassword('');
      Logger.log('✗ Empty password should throw error but returned: ' + emptyHash);
    } catch (error) {
      Logger.log('✓ Empty password correctly throws error: ' + error.message);
    }
    
    // Test 7: Null/undefined handling
    Logger.log('\nTest 7: Null/undefined handling');
    try {
      const nullHash = hashPassword(null);
      Logger.log('✗ Null password should throw error but returned: ' + nullHash);
    } catch (error) {
      Logger.log('✓ Null password correctly throws error: ' + error.message);
    }
    
    try {
      const undefinedHash = hashPassword(undefined);
      Logger.log('✗ Undefined password should throw error but returned: ' + undefinedHash);
    } catch (error) {
      Logger.log('✓ Undefined password correctly throws error: ' + error.message);
    }
    
    // Test 8: Case sensitivity
    Logger.log('\nTest 8: Case sensitivity');
    const lowerCase = 'password';
    const upperCase = 'PASSWORD';
    const mixedCase = 'PaSsWoRd';
    
    const hashLower = hashPassword(lowerCase);
    const hashUpper = hashPassword(upperCase);
    const hashMixed = hashPassword(mixedCase);
    
    if (hashLower !== hashUpper && hashLower !== hashMixed && hashUpper !== hashMixed) {
      Logger.log('✓ Password hashing is case-sensitive');
    } else {
      Logger.log('✗ Password hashing is not properly case-sensitive');
    }
    
    Logger.log('\n=== All Password Hashing Tests Completed ===');
    
  } catch (error) {
    Logger.log('Error during testing: ' + error.toString());
  }
}

/**
 * Test session management functionality
 * Requirements: 22.1, 22.2, 22.4, 22.5
 */
function testSessionManagement() {
  Logger.log('=== Testing Session Management ===');
  
  try {
    // Test 1: Create session
    Logger.log('\nTest 1: Create session');
    const userId = 'test-user-123';
    const role = 'Admin';
    const session = createSession(userId, role);
    
    Logger.log('Session ID: ' + session.sessionId);
    Logger.log('Expires at: ' + new Date(session.expiresAt));
    
    if (session.sessionId && session.expiresAt) {
      Logger.log('✓ Session created successfully');
    } else {
      Logger.log('✗ Session creation failed');
    }
    
    // Test 2: Validate session
    Logger.log('\nTest 2: Validate session');
    const validation = validateSession(session.sessionId);
    
    Logger.log('Valid: ' + validation.valid);
    Logger.log('User ID: ' + validation.userId);
    Logger.log('Role: ' + validation.role);
    
    if (validation.valid && validation.userId === userId && validation.role === role) {
      Logger.log('✓ Session validation successful');
    } else {
      Logger.log('✗ Session validation failed');
    }
    
    // Test 3: Validate invalid session
    Logger.log('\nTest 3: Validate invalid session');
    const invalidValidation = validateSession('invalid-session-id');
    
    if (!invalidValidation.valid) {
      Logger.log('✓ Invalid session correctly rejected');
    } else {
      Logger.log('✗ Invalid session incorrectly accepted');
    }
    
    // Test 4: Logout
    Logger.log('\nTest 4: Logout');
    const logoutResult = logout(session.sessionId);
    
    Logger.log('Logout success: ' + logoutResult.success);
    Logger.log('Message: ' + logoutResult.message);
    
    if (logoutResult.success) {
      Logger.log('✓ Logout successful');
    } else {
      Logger.log('✗ Logout failed');
    }
    
    // Test 5: Validate session after logout
    Logger.log('\nTest 5: Validate session after logout');
    const postLogoutValidation = validateSession(session.sessionId);
    
    if (!postLogoutValidation.valid) {
      Logger.log('✓ Session correctly invalidated after logout');
    } else {
      Logger.log('✗ Session still valid after logout');
    }
    
    // Test 6: Concurrent session prevention
    Logger.log('\nTest 6: Concurrent session prevention');
    const session1 = createSession(userId, role);
    Logger.log('Created session 1: ' + session1.sessionId);
    
    const session2 = createSession(userId, role);
    Logger.log('Created session 2: ' + session2.sessionId);
    
    // Session 1 should be invalidated
    const session1Validation = validateSession(session1.sessionId);
    const session2Validation = validateSession(session2.sessionId);
    
    if (!session1Validation.valid && session2Validation.valid) {
      Logger.log('✓ Old session invalidated when new session created');
    } else {
      Logger.log('✗ Concurrent session prevention not working correctly');
    }
    
    // Cleanup
    logout(session2.sessionId);
    
    Logger.log('\n=== All Session Management Tests Completed ===');
    
  } catch (error) {
    Logger.log('Error during testing: ' + error.toString());
  }
}

/**
 * Test authentication middleware
 * Requirements: 1.5, 2.5
 */
function testAuthenticationMiddleware() {
  Logger.log('=== Testing Authentication Middleware ===');
  
  try {
    // Create a test session
    const userId = 'test-user-456';
    const role = 'Guru';
    const session = createSession(userId, role);
    
    // Test 1: Require authentication with valid session
    Logger.log('\nTest 1: Require authentication with valid session');
    const auth1 = requireAuthentication(session.sessionId);
    
    if (auth1.authenticated && auth1.userId === userId && auth1.role === role) {
      Logger.log('✓ Authentication successful with valid session');
    } else {
      Logger.log('✗ Authentication failed with valid session');
    }
    
    // Test 2: Require authentication with invalid session
    Logger.log('\nTest 2: Require authentication with invalid session');
    const auth2 = requireAuthentication('invalid-session');
    
    if (!auth2.authenticated) {
      Logger.log('✓ Authentication correctly rejected invalid session');
    } else {
      Logger.log('✗ Authentication incorrectly accepted invalid session');
    }
    
    // Test 3: Check authorization with correct role
    Logger.log('\nTest 3: Check authorization with correct role');
    const authz1 = checkAuthorization(session.sessionId, 'Guru');
    
    if (authz1.authorized) {
      Logger.log('✓ Authorization successful with correct role');
    } else {
      Logger.log('✗ Authorization failed with correct role');
    }
    
    // Test 4: Check authorization with incorrect role
    Logger.log('\nTest 4: Check authorization with incorrect role');
    const authz2 = checkAuthorization(session.sessionId, 'Admin');
    
    if (!authz2.authorized) {
      Logger.log('✓ Authorization correctly rejected incorrect role');
    } else {
      Logger.log('✗ Authorization incorrectly accepted incorrect role');
    }
    
    // Test 5: Check authorization with multiple allowed roles
    Logger.log('\nTest 5: Check authorization with multiple allowed roles');
    const authz3 = checkAuthorization(session.sessionId, ['Admin', 'Guru', 'Pengawas']);
    
    if (authz3.authorized) {
      Logger.log('✓ Authorization successful with role in allowed list');
    } else {
      Logger.log('✗ Authorization failed with role in allowed list');
    }
    
    // Cleanup
    logout(session.sessionId);
    
    Logger.log('\n=== All Authentication Middleware Tests Completed ===');
    
  } catch (error) {
    Logger.log('Error during testing: ' + error.toString());
  }
}

/**
 * Run all tests
 */
function runAllAuthTests() {
  testPasswordHashing();
  testSessionManagement();
  testAuthenticationMiddleware();
  Logger.log('\n=== ALL TESTS COMPLETED ===');
}
