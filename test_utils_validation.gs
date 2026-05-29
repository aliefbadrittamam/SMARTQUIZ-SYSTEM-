/**
 * Test file for Utils.gs validation functions
 * Task 2.1 - Verification tests
 */

function testValidationFunctions() {
  Logger.log('=== Testing Validation Functions ===');
  
  // Test 1: validateRequired
  Logger.log('\n--- Test validateRequired ---');
  const req1 = validateRequired('test value', 'TestField');
  Logger.log('Valid input: ' + JSON.stringify(req1));
  
  const req2 = validateRequired('', 'TestField');
  Logger.log('Empty string: ' + JSON.stringify(req2));
  
  const req3 = validateRequired(null, 'TestField');
  Logger.log('Null value: ' + JSON.stringify(req3));
  
  // Test 2: validateEmail
  Logger.log('\n--- Test validateEmail ---');
  const email1 = validateEmail('user@example.com');
  Logger.log('Valid email: ' + JSON.stringify(email1));
  
  const email2 = validateEmail('invalid-email');
  Logger.log('Invalid email: ' + JSON.stringify(email2));
  
  const email3 = validateEmail('');
  Logger.log('Empty email: ' + JSON.stringify(email3));
  
  // Test 3: validateNumeric
  Logger.log('\n--- Test validateNumeric ---');
  const num1 = validateNumeric(50, 1, 100, 'Score');
  Logger.log('Valid number in range: ' + JSON.stringify(num1));
  
  const num2 = validateNumeric(150, 1, 100, 'Score');
  Logger.log('Number above max: ' + JSON.stringify(num2));
  
  const num3 = validateNumeric('abc', 1, 100, 'Score');
  Logger.log('Non-numeric value: ' + JSON.stringify(num3));
  
  // Test 4: validateDate
  Logger.log('\n--- Test validateDate ---');
  const date1 = validateDate('2024-01-15', 'StartDate');
  Logger.log('Valid date string: ' + JSON.stringify(date1));
  
  const date2 = validateDate('invalid-date', 'StartDate');
  Logger.log('Invalid date string: ' + JSON.stringify(date2));
  
  const date3 = validateDate(new Date(), 'StartDate');
  Logger.log('Date object: ' + JSON.stringify(date3));
  
  // Test 5: sanitizeInput
  Logger.log('\n--- Test sanitizeInput ---');
  const san1 = sanitizeInput('Hello World');
  Logger.log('Safe text: ' + san1);
  
  const san2 = sanitizeInput('<script>alert("XSS")</script>');
  Logger.log('Script tag: ' + san2);
  
  const san3 = sanitizeInput('<img src=x onerror="alert(1)">');
  Logger.log('Event handler: ' + san3);
  
  const san4 = sanitizeInput('Normal text with <b>HTML</b>');
  Logger.log('HTML tags: ' + san4);
  
  Logger.log('\n=== All Tests Completed ===');
}
