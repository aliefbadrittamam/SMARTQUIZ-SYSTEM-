/**
 * Test file for scoring functions in Utils.gs
 * Tests Requirements: 12.1, 12.2, 12.3, 12.4
 */

/**
 * Test calculateScore function with various scenarios
 */
function testCalculateScore() {
  Logger.log('=== Testing calculateScore Function ===');
  
  // Test Case 1: All correct answers
  Logger.log('\n--- Test Case 1: All Correct Answers ---');
  const soalList1 = [
    { id: 'soal1', correct_answer: 'A', points: 10 },
    { id: 'soal2', correct_answer: 'B', points: 20 },
    { id: 'soal3', correct_answer: 'C', points: 30 }
  ];
  const answers1 = {
    'soal1': 'A',
    'soal2': 'B',
    'soal3': 'C'
  };
  const result1 = calculateScore(answers1, soalList1, 60);
  Logger.log('Expected: totalScore=60, percentage=100, status=Pass');
  Logger.log('Result: ' + JSON.stringify(result1));
  Logger.log('PASS: ' + (result1.totalScore === 60 && result1.percentage === 100 && result1.passFailStatus === 'Pass'));
  
  // Test Case 2: All wrong answers
  Logger.log('\n--- Test Case 2: All Wrong Answers ---');
  const answers2 = {
    'soal1': 'B',
    'soal2': 'C',
    'soal3': 'D'
  };
  const result2 = calculateScore(answers2, soalList1, 60);
  Logger.log('Expected: totalScore=0, percentage=0, status=Fail');
  Logger.log('Result: ' + JSON.stringify(result2));
  Logger.log('PASS: ' + (result2.totalScore === 0 && result2.percentage === 0 && result2.passFailStatus === 'Fail'));
  
  // Test Case 3: Partial correct answers (50%)
  Logger.log('\n--- Test Case 3: Partial Correct (50%) ---');
  const answers3 = {
    'soal1': 'A',  // Correct (10 points)
    'soal2': 'C',  // Wrong (0 points)
    'soal3': 'C'   // Correct (30 points)
  };
  const result3 = calculateScore(answers3, soalList1, 60);
  Logger.log('Expected: totalScore=40, percentage=66.67, status=Pass');
  Logger.log('Result: ' + JSON.stringify(result3));
  const percentage3 = Math.round(result3.percentage * 100) / 100;
  Logger.log('PASS: ' + (result3.totalScore === 40 && percentage3 === 66.67 && result3.passFailStatus === 'Pass'));
  
  // Test Case 4: Exactly at passing threshold
  Logger.log('\n--- Test Case 4: Exactly at Passing Threshold (60%) ---');
  const soalList4 = [
    { id: 'soal1', correct_answer: 'A', points: 60 },
    { id: 'soal2', correct_answer: 'B', points: 40 }
  ];
  const answers4 = {
    'soal1': 'A',  // Correct (60 points)
    'soal2': 'C'   // Wrong (0 points)
  };
  const result4 = calculateScore(answers4, soalList4, 60);
  Logger.log('Expected: totalScore=60, percentage=60, status=Pass');
  Logger.log('Result: ' + JSON.stringify(result4));
  Logger.log('PASS: ' + (result4.totalScore === 60 && result4.percentage === 60 && result4.passFailStatus === 'Pass'));
  
  // Test Case 5: Just below passing threshold
  Logger.log('\n--- Test Case 5: Just Below Passing Threshold (59%) ---');
  const soalList5 = [
    { id: 'soal1', correct_answer: 'A', points: 59 },
    { id: 'soal2', correct_answer: 'B', points: 41 }
  ];
  const answers5 = {
    'soal1': 'A',  // Correct (59 points)
    'soal2': 'C'   // Wrong (0 points)
  };
  const result5 = calculateScore(answers5, soalList5, 60);
  Logger.log('Expected: totalScore=59, percentage=59, status=Fail');
  Logger.log('Result: ' + JSON.stringify(result5));
  Logger.log('PASS: ' + (result5.totalScore === 59 && result5.percentage === 59 && result5.passFailStatus === 'Fail'));
  
  // Test Case 6: Case-insensitive answer comparison
  Logger.log('\n--- Test Case 6: Case-Insensitive Comparison ---');
  const soalList6 = [
    { id: 'soal1', correct_answer: 'A', points: 50 },
    { id: 'soal2', correct_answer: 'b', points: 50 }
  ];
  const answers6 = {
    'soal1': 'a',  // Lowercase should match uppercase
    'soal2': 'B'   // Uppercase should match lowercase
  };
  const result6 = calculateScore(answers6, soalList6, 60);
  Logger.log('Expected: totalScore=100, percentage=100, status=Pass');
  Logger.log('Result: ' + JSON.stringify(result6));
  Logger.log('PASS: ' + (result6.totalScore === 100 && result6.percentage === 100 && result6.passFailStatus === 'Pass'));
  
  // Test Case 7: Missing answers (unanswered questions)
  Logger.log('\n--- Test Case 7: Missing Answers ---');
  const answers7 = {
    'soal1': 'A'  // Only answered first question
    // soal2 and soal3 not answered
  };
  const result7 = calculateScore(answers7, soalList1, 60);
  Logger.log('Expected: totalScore=10, percentage=16.67, status=Fail');
  Logger.log('Result: ' + JSON.stringify(result7));
  const percentage7 = Math.round(result7.percentage * 100) / 100;
  Logger.log('PASS: ' + (result7.totalScore === 10 && percentage7 === 16.67 && result7.passFailStatus === 'Fail'));
  
  // Test Case 8: Empty answers object
  Logger.log('\n--- Test Case 8: Empty Answers Object ---');
  const answers8 = {};
  const result8 = calculateScore(answers8, soalList1, 60);
  Logger.log('Expected: totalScore=0, percentage=0, status=Fail');
  Logger.log('Result: ' + JSON.stringify(result8));
  Logger.log('PASS: ' + (result8.totalScore === 0 && result8.percentage === 0 && result8.passFailStatus === 'Fail'));
  
  // Test Case 9: Different point values
  Logger.log('\n--- Test Case 9: Different Point Values ---');
  const soalList9 = [
    { id: 'soal1', correct_answer: 'A', points: 5 },
    { id: 'soal2', correct_answer: 'B', points: 15 },
    { id: 'soal3', correct_answer: 'C', points: 25 },
    { id: 'soal4', correct_answer: 'D', points: 55 }
  ];
  const answers9 = {
    'soal1': 'A',  // Correct (5 points)
    'soal2': 'B',  // Correct (15 points)
    'soal3': 'A',  // Wrong (0 points)
    'soal4': 'D'   // Correct (55 points)
  };
  const result9 = calculateScore(answers9, soalList9, 70);
  Logger.log('Expected: totalScore=75, percentage=75, status=Pass');
  Logger.log('Result: ' + JSON.stringify(result9));
  Logger.log('PASS: ' + (result9.totalScore === 75 && result9.percentage === 75 && result9.passFailStatus === 'Pass'));
  
  // Test Case 10: Zero total possible points (edge case)
  Logger.log('\n--- Test Case 10: Zero Total Possible Points (Edge Case) ---');
  const soalList10 = [];
  const answers10 = {};
  const result10 = calculateScore(answers10, soalList10, 60);
  Logger.log('Expected: totalScore=0, percentage=0, status=Fail');
  Logger.log('Result: ' + JSON.stringify(result10));
  Logger.log('PASS: ' + (result10.totalScore === 0 && result10.percentage === 0 && result10.passFailStatus === 'Fail'));
  
  Logger.log('\n=== All Tests Completed ===');
}

/**
 * Run all tests
 */
function runAllScoringTests() {
  try {
    testCalculateScore();
    Logger.log('\n✓ All scoring tests completed successfully!');
  } catch (error) {
    Logger.log('\n✗ Test failed with error: ' + error.toString());
    Logger.log('Stack trace: ' + error.stack);
  }
}
