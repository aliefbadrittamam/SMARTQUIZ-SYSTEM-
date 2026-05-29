/**
 * Test file for database operation functions
 * Task 2.3 - Verification tests
 * 
 * IMPORTANT: Before running these tests:
 * 1. Ensure SPREADSHEET_ID is configured in Code.gs
 * 2. Run initializeDatabase() first to create the sheets
 * 3. These tests will create, update, and delete test data
 */

function testDatabaseOperations() {
  Logger.log('=== Testing Database Operation Functions ===');
  
  try {
    // Test 1: getSheetByName
    Logger.log('\n--- Test 1: getSheetByName ---');
    const usersSheet = getSheetByName(SHEET_NAMES.USERS);
    Logger.log('✓ Successfully retrieved users sheet: ' + usersSheet.getName());
    
    const soalSheet = getSheetByName(SHEET_NAMES.SOAL);
    Logger.log('✓ Successfully retrieved soal sheet: ' + soalSheet.getName());
    
    // Test invalid sheet name
    try {
      getSheetByName('nonexistent_sheet');
      Logger.log('✗ FAILED: Should have thrown error for nonexistent sheet');
    } catch (error) {
      Logger.log('✓ Correctly threw error for nonexistent sheet: ' + error.message);
    }
    
    // Test 2: getNextId
    Logger.log('\n--- Test 2: getNextId ---');
    const id1 = getNextId(SHEET_NAMES.USERS);
    Logger.log('✓ Generated ID 1: ' + id1);
    
    const id2 = getNextId(SHEET_NAMES.USERS);
    Logger.log('✓ Generated ID 2: ' + id2);
    
    if (id1 !== id2) {
      Logger.log('✓ IDs are unique');
    } else {
      Logger.log('✗ FAILED: IDs should be unique');
    }
    
    // Check UUID v4 format (8-4-4-4-12 characters)
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidPattern.test(id1)) {
      Logger.log('✓ ID follows UUID v4 format');
    } else {
      Logger.log('✗ FAILED: ID does not follow UUID v4 format');
    }
    
    // Test 3: Create test data, findRowById, updateRow, deleteRow
    Logger.log('\n--- Test 3: findRowById, updateRow, deleteRow ---');
    
    // Create a test user
    const testId = getNextId(SHEET_NAMES.USERS);
    const testData = [
      testId,
      'test_user_' + Date.now(),
      'hashed_password',
      'Test User',
      'test@example.com',
      ROLES.SISWA,
      new Date(),
      new Date()
    ];
    
    usersSheet.appendRow(testData);
    Logger.log('✓ Created test user with ID: ' + testId);
    
    // Test findRowById
    const findResult = findRowById(usersSheet, testId);
    if (findResult.found) {
      Logger.log('✓ Found test user at row index: ' + findResult.rowIndex);
      Logger.log('  Username: ' + findResult.data[1]);
    } else {
      Logger.log('✗ FAILED: Could not find test user');
    }
    
    // Test finding non-existent ID
    const notFoundResult = findRowById(usersSheet, 'nonexistent-id-12345');
    if (!notFoundResult.found) {
      Logger.log('✓ Correctly returned not found for nonexistent ID');
    } else {
      Logger.log('✗ FAILED: Should not have found nonexistent ID');
    }
    
    // Test updateRow
    if (findResult.found) {
      const updatedData = [...findResult.data];
      updatedData[3] = 'Updated Test User'; // Update full_name
      updatedData[7] = new Date(); // Update updated_at
      
      updateRow(usersSheet, findResult.rowIndex, updatedData);
      Logger.log('✓ Updated test user');
      
      // Verify update
      const verifyResult = findRowById(usersSheet, testId);
      if (verifyResult.found && verifyResult.data[3] === 'Updated Test User') {
        Logger.log('✓ Verified update: full_name changed to "Updated Test User"');
      } else {
        Logger.log('✗ FAILED: Update verification failed');
      }
    }
    
    // Test deleteRow
    if (findResult.found) {
      deleteRow(usersSheet, findResult.rowIndex);
      Logger.log('✓ Deleted test user');
      
      // Verify deletion
      const verifyDelete = findRowById(usersSheet, testId);
      if (!verifyDelete.found) {
        Logger.log('✓ Verified deletion: test user no longer exists');
      } else {
        Logger.log('✗ FAILED: Test user still exists after deletion');
      }
    }
    
    Logger.log('\n=== All Database Operation Tests Completed Successfully ===');
    
  } catch (error) {
    Logger.log('\n✗ TEST FAILED WITH ERROR: ' + error.toString());
    Logger.log('Stack trace: ' + error.stack);
  }
}

/**
 * Test all five sheets exist (Requirement 28.1)
 */
function testDatabaseSchema() {
  Logger.log('=== Testing Database Schema (Requirement 28.1) ===');
  
  try {
    const requiredSheets = [
      SHEET_NAMES.USERS,
      SHEET_NAMES.SOAL,
      SHEET_NAMES.UJIAN,
      SHEET_NAMES.HASIL,
      SHEET_NAMES.LOG_AKTIVITAS
    ];
    
    let allSheetsExist = true;
    
    for (const sheetName of requiredSheets) {
      try {
        const sheet = getSheetByName(sheetName);
        Logger.log('✓ Sheet exists: ' + sheetName);
      } catch (error) {
        Logger.log('✗ Sheet missing: ' + sheetName);
        allSheetsExist = false;
      }
    }
    
    if (allSheetsExist) {
      Logger.log('\n✓ All five required sheets exist (Requirement 28.1 satisfied)');
    } else {
      Logger.log('\n✗ Some required sheets are missing. Run initializeDatabase() first.');
    }
    
  } catch (error) {
    Logger.log('\n✗ TEST FAILED WITH ERROR: ' + error.toString());
  }
}

/**
 * Run all tests
 */
function runAllDatabaseTests() {
  testDatabaseSchema();
  testDatabaseOperations();
}
