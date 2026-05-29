/**
 * Test file for logging functions
 * Tests logActivity() and getClientIpAddress()
 */

/**
 * Test logActivity function
 * Requirements: 20.1, 20.2, 20.3
 */
function testLogActivity() {
  Logger.log('=== Testing logActivity() ===');
  
  try {
    // Test 1: Log a LOGIN action
    const result1 = logActivity(
      'test-user-id-123',
      ACTION_TYPES.LOGIN,
      null,
      null,
      { browser: 'Chrome', timestamp: new Date().toISOString() }
    );
    Logger.log('Test 1 - LOGIN action: ' + (result1 ? 'PASS' : 'FAIL'));
    
    // Test 2: Log a CREATE action
    const result2 = logActivity(
      'test-user-id-456',
      ACTION_TYPES.CREATE,
      ENTITY_TYPES.SOAL,
      'soal-id-789',
      { questionText: 'Test question', subject: 'Math' }
    );
    Logger.log('Test 2 - CREATE action: ' + (result2 ? 'PASS' : 'FAIL'));
    
    // Test 3: Log a VIOLATION action
    const result3 = logActivity(
      'test-student-id-999',
      ACTION_TYPES.VIOLATION,
      ENTITY_TYPES.UJIAN,
      'ujian-id-111',
      { violationType: VIOLATION_TYPES.TAB_SWITCH, warningCount: 1 }
    );
    Logger.log('Test 3 - VIOLATION action: ' + (result3 ? 'PASS' : 'FAIL'));
    
    // Test 4: Log with null details
    const result4 = logActivity(
      'test-user-id-222',
      ACTION_TYPES.LOGOUT,
      null,
      null,
      null
    );
    Logger.log('Test 4 - LOGOUT with null details: ' + (result4 ? 'PASS' : 'FAIL'));
    
    // Test 5: Log with empty userId (should still work)
    const result5 = logActivity(
      '',
      ACTION_TYPES.DELETE,
      ENTITY_TYPES.USER,
      'user-id-333',
      { reason: 'Account deactivation' }
    );
    Logger.log('Test 5 - DELETE with empty userId: ' + (result5 ? 'PASS' : 'FAIL'));
    
    Logger.log('=== All logActivity tests completed ===');
    
    return {
      success: true,
      message: 'All logging tests completed. Check the log_aktivitas sheet for entries.'
    };
    
  } catch (error) {
    Logger.log('Error in testLogActivity: ' + error.toString());
    return {
      success: false,
      message: 'Error: ' + error.toString()
    };
  }
}

/**
 * Test getClientIpAddress function
 * Requirements: 20.1
 */
function testGetClientIpAddress() {
  Logger.log('=== Testing getClientIpAddress() ===');
  
  try {
    const ipAddress = getClientIpAddress();
    Logger.log('IP Address returned: ' + ipAddress);
    
    // Check that it returns a string
    if (typeof ipAddress === 'string') {
      Logger.log('Test PASS - Returns a string');
    } else {
      Logger.log('Test FAIL - Does not return a string');
    }
    
    // Note: In Google Apps Script, we expect 'N/A (GAS limitation)' or 'Unknown'
    if (ipAddress === 'N/A (GAS limitation)' || ipAddress === 'Unknown') {
      Logger.log('Test PASS - Returns expected placeholder value');
    } else {
      Logger.log('Test INFO - Returns actual IP: ' + ipAddress);
    }
    
    Logger.log('=== getClientIpAddress test completed ===');
    
    return {
      success: true,
      message: 'getClientIpAddress test completed. IP: ' + ipAddress
    };
    
  } catch (error) {
    Logger.log('Error in testGetClientIpAddress: ' + error.toString());
    return {
      success: false,
      message: 'Error: ' + error.toString()
    };
  }
}

/**
 * Run all logging tests
 */
function runAllLoggingTests() {
  Logger.log('========================================');
  Logger.log('RUNNING ALL LOGGING FUNCTION TESTS');
  Logger.log('========================================');
  
  const result1 = testGetClientIpAddress();
  Logger.log('');
  
  const result2 = testLogActivity();
  Logger.log('');
  
  Logger.log('========================================');
  Logger.log('ALL TESTS COMPLETED');
  Logger.log('========================================');
  
  return {
    success: result1.success && result2.success,
    results: {
      getClientIpAddress: result1,
      logActivity: result2
    }
  };
}

/**
 * Verify logging function implementation
 * This function checks that the logging functions exist and have correct signatures
 */
function verifyLoggingImplementation() {
  Logger.log('=== Verifying Logging Implementation ===');
  
  const checks = [];
  
  // Check 1: logActivity function exists
  if (typeof logActivity === 'function') {
    checks.push({ name: 'logActivity exists', status: 'PASS' });
  } else {
    checks.push({ name: 'logActivity exists', status: 'FAIL' });
  }
  
  // Check 2: getClientIpAddress function exists
  if (typeof getClientIpAddress === 'function') {
    checks.push({ name: 'getClientIpAddress exists', status: 'PASS' });
  } else {
    checks.push({ name: 'getClientIpAddress exists', status: 'FAIL' });
  }
  
  // Check 3: logActivity has correct parameter count (5 parameters)
  if (logActivity.length === 5) {
    checks.push({ name: 'logActivity has 5 parameters', status: 'PASS' });
  } else {
    checks.push({ name: 'logActivity has 5 parameters', status: 'FAIL - has ' + logActivity.length });
  }
  
  // Check 4: getClientIpAddress has correct parameter count (0 parameters)
  if (getClientIpAddress.length === 0) {
    checks.push({ name: 'getClientIpAddress has 0 parameters', status: 'PASS' });
  } else {
    checks.push({ name: 'getClientIpAddress has 0 parameters', status: 'FAIL - has ' + getClientIpAddress.length });
  }
  
  // Check 5: Required constants exist
  const constantChecks = [
    { name: 'SHEET_NAMES.LOG_AKTIVITAS', value: SHEET_NAMES.LOG_AKTIVITAS },
    { name: 'ACTION_TYPES', value: ACTION_TYPES },
    { name: 'ENTITY_TYPES', value: ENTITY_TYPES },
    { name: 'VIOLATION_TYPES', value: VIOLATION_TYPES }
  ];
  
  constantChecks.forEach(check => {
    if (check.value !== undefined) {
      checks.push({ name: check.name + ' exists', status: 'PASS' });
    } else {
      checks.push({ name: check.name + ' exists', status: 'FAIL' });
    }
  });
  
  // Print results
  Logger.log('Verification Results:');
  checks.forEach(check => {
    Logger.log('  ' + check.name + ': ' + check.status);
  });
  
  const allPassed = checks.every(check => check.status === 'PASS');
  Logger.log('');
  Logger.log('Overall: ' + (allPassed ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED'));
  Logger.log('=== Verification Complete ===');
  
  return {
    success: allPassed,
    checks: checks
  };
}
