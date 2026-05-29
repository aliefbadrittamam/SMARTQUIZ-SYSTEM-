# Implementation Plan: Smart Quiz System

## Overview

Smart Quiz System adalah aplikasi Computer-Based Testing (CBT) berbasis Google Apps Script dengan Google Spreadsheet sebagai database. Implementasi akan dilakukan secara incremental dengan membangun backend modules terlebih dahulu, kemudian frontend pages, dan terakhir integrasi serta testing.

**Technology Stack:**
- Backend: Google Apps Script (.gs files)
- Database: Google Spreadsheet (5 sheets)
- Frontend: HTML5, Bootstrap 5, JavaScript
- Libraries: Chart.js, SweetAlert2, Font Awesome 6

**Implementation Approach:**
1. Setup project structure dan database schema
2. Implement core utility functions dan authentication
3. Build backend modules (Admin, Guru, Pengawas, Siswa)
4. Create frontend pages dengan UI components
5. Implement quiz engine dengan anti-cheat features
6. Integration testing dan deployment configuration

## Tasks

### Phase 1: Project Setup and Core Infrastructure

- [x] 1. Setup project structure dan database schema
  - Create Google Apps Script project dengan nama "Smart Quiz System"
  - Create Google Spreadsheet dengan 5 sheets: users, soal, ujian, hasil, log_aktivitas
  - Setup column headers untuk setiap sheet sesuai database schema
  - Create Code.gs sebagai entry point dengan global constants
  - _Requirements: 28.1, 28.2, 28.3, 28.4, 28.5, 28.6, 30.1_

- [x] 2. Implement Utils Module - Core utilities
  - [x] 2.1 Create Utils.gs dengan validation functions
    - Implement validateRequired(), validateEmail(), validateNumeric(), validateDate()
    - Implement sanitizeInput() untuk XSS prevention
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5_
  
  - [ ]* 2.2 Write property tests for validation functions
    - **Property 6: Input Sanitization Idempotence**
    - **Property 7: Sanitization Preserves Safe Content**
    - **Property 8: Email Validation Correctness**
    - **Property 9: Numeric Range Validation Accuracy**
    - **Property 10: Date Ordering Validation**
    - **Property 11: Duration Range Validation**
    - **Validates: Requirements 21.2, 21.3, 21.4, 6.5, 6.6_**

  - [x] 2.3 Implement database operation functions
    - Implement getSheetByName(), getNextId(), findRowById(), updateRow(), deleteRow()
    - _Requirements: 28.1_
  
  - [x] 2.4 Implement formatting functions
    - Implement formatDate(), formatDuration(), formatPercentage()
    - _Requirements: 12.3, 14.3, 15.2_
  
  - [x] 2.5 Implement logging function
    - Implement logActivity() untuk audit trail
    - Implement getClientIpAddress()
    - _Requirements: 20.1, 20.2, 20.3_

- [x] 3. Implement scoring and calculation functions
  - [x] 3.1 Create scoring functions in Utils.gs
    - Implement calculateScore() untuk menghitung total score dari answers
    - Implement percentage calculation logic
    - Implement pass/fail determination logic
    - _Requirements: 12.1, 12.2, 12.3, 12.4_
  
  - [ ]* 3.2 Write property tests for scoring functions
    - **Property 3: Score Calculation Accuracy**
    - **Property 4: Percentage Calculation Bounds**
    - **Property 5: Pass/Fail Determination Consistency**
    - **Property 12: Score Calculation Non-Negativity**
    - **Property 13: Percentage Calculation Monotonicity**
    - **Validates: Requirements 12.1, 12.2, 12.3, 12.4**

- [ ] 4. Checkpoint - Verify core utilities
  - Ensure all utility functions work correctly, ask the user if questions arise.

### Phase 2: Authentication and Session Management

- [ ] 5. Implement Authentication Module
  - [x] 5.1 Create Auth.gs dengan password hashing
    - Implement hashPassword() menggunakan SHA-256
    - _Requirements: 1.3_
  
  - [ ]* 5.2 Write property tests for password hashing
    - **Property 1: Password Hashing Consistency**
    - **Property 2: Password Hash Length Invariant**
    - **Validates: Requirements 1.3**

  - [ ] 5.3 Implement session management functions
    - Implement createSession() dengan UUID v4 dan expiration (8 hours)
    - Implement validateSession() untuk validasi session ID
    - Implement logout() untuk invalidate session
    - Use PropertiesService.getUserProperties() untuk session storage
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5_
  
  - [ ] 5.4 Implement login function
    - Implement login(username, password) dengan credential validation
    - Return success status, role, message, dan sessionId
    - Log login activity ke audit trail
    - _Requirements: 1.1, 1.2, 20.1_
  
  - [ ] 5.5 Implement authentication middleware
    - Create function untuk redirect unauthenticated users ke login page
    - _Requirements: 1.5_

- [ ] 6. Create login page (login.html)
  - [ ] 6.1 Build login page structure
    - Create HTML structure dengan Bootstrap 5 form
    - Add username dan password input fields
    - Add login button dan error message container
    - Include SweetAlert2, Font Awesome 6, Google Fonts (Poppins)
    - _Requirements: 1.1, 29.1, 29.2, 29.3, 29.7_
  
  - [ ] 6.2 Implement login client-side logic
    - Add JavaScript untuk handle form submission
    - Call google.script.run.login() dengan credentials
    - Handle success: redirect ke dashboard sesuai role
    - Handle error: display error message dengan SweetAlert2
    - _Requirements: 1.1, 1.2, 27.1, 27.2_

- [ ] 7. Checkpoint - Test authentication flow
  - Ensure login, session validation, and logout work correctly, ask the user if questions arise.

### Phase 3: Admin Module Implementation

- [ ] 8. Implement Admin Module - User Management
  - [ ] 8.1 Create Admin.gs dengan user CRUD functions
    - Implement createUser(username, password, fullName, email, role)
    - Implement updateUser(userId, userData)
    - Implement deleteUser(userId)
    - Implement getAllUsers(filterRole)
    - Add validation: unique username, valid email format
    - Log all user management activities
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 20.2_

  - [ ]* 8.2 Write unit tests for user management
    - Test createUser dengan valid dan invalid data
    - Test username uniqueness validation
    - Test email format validation
    - Test updateUser dan deleteUser operations
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 3.6_

- [ ] 9. Implement Admin Module - Statistics
  - [ ] 9.1 Create statistics functions in Admin.gs
    - Implement getSystemStatistics(dateRange) untuk total counts
    - Implement getParticipationChart(dateRange) untuk Chart.js data
    - Implement getScoresBySubjectChart() untuk Chart.js data
    - Implement getPassFailChart() untuk Chart.js data
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6_

- [ ] 10. Implement Admin Module - Export Functions
  - [ ] 10.1 Create export functions in Admin.gs
    - Implement exportResultsToPDF(ujianId)
    - Implement exportResultsToExcel(ujianId)
    - Implement exportUsersToExcel()
    - Implement createBackup() untuk manual database backup
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 18.1, 18.2, 18.3, 18.4, 18.5, 26.2_

- [ ] 11. Create Admin Dashboard (admin.html)
  - [ ] 11.1 Build admin page structure
    - Create HTML structure dengan navigation bar
    - Add sections: User Management, Soal Management, Statistics, Export
    - Include Chart.js untuk visualizations
    - Use Bootstrap 5 components (tables, cards, buttons)
    - _Requirements: 2.1, 29.1, 29.2, 29.3, 29.4, 29.5, 29.6_
  
  - [ ] 11.2 Implement user management UI
    - Add user list table dengan filter by role
    - Add create/edit user modal forms
    - Add delete confirmation dialogs dengan SweetAlert2
    - Wire up client-side calls ke Admin.gs functions
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 29.7_
  
  - [ ] 11.3 Implement statistics dashboard UI
    - Add statistics cards untuk total counts
    - Add Chart.js charts untuk participation, scores, pass/fail
    - Add date range filter
    - Wire up client-side calls ke statistics functions
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_

  - [ ] 11.4 Implement export UI
    - Add export buttons untuk PDF dan Excel
    - Add audit trail viewer dengan filters
    - Wire up client-side calls ke export functions
    - _Requirements: 17.1, 17.4, 18.1, 18.4, 20.4_

- [ ] 12. Checkpoint - Test admin module
  - Ensure user management, statistics, and export features work correctly, ask the user if questions arise.

### Phase 4: Guru Module Implementation

- [ ] 13. Implement Guru Module - Soal Management
  - [ ] 13.1 Create Guru.gs dengan soal CRUD functions
    - Implement createSoal(soalData) dengan validation
    - Implement updateSoal(soalId, soalData)
    - Implement deleteSoal(soalId) dengan check for active ujian
    - Implement getSoalByGuru(guruId, filters)
    - Validate: minimum 2 options, exactly 1 correct answer
    - Log all soal management activities
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 20.2_
  
  - [ ]* 13.2 Write unit tests for soal management
    - Test createSoal dengan valid dan invalid data
    - Test validation: minimum options, correct answer
    - Test deleteSoal prevention untuk active ujian
    - _Requirements: 4.1, 4.3, 4.5_

- [ ] 14. Implement Guru Module - Soal Import
  - [ ] 14.1 Create import function in Guru.gs
    - Implement importSoalFromFile(fileData, guruId)
    - Parse Excel/CSV file format
    - Validate required fields untuk setiap row
    - Detect dan skip duplicate question text
    - Return import summary dengan count dan errors
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  
  - [ ]* 14.2 Write unit tests for soal import
    - Test import dengan valid file
    - Test import dengan invalid format
    - Test duplicate detection
    - _Requirements: 5.1, 5.2, 5.5_

- [ ] 15. Implement Guru Module - Ujian Management
  - [ ] 15.1 Create ujian CRUD functions in Guru.gs
    - Implement createUjian(ujianData) dengan validation
    - Implement updateUjian(ujianId, ujianData)
    - Implement getUjianByGuru(guruId)
    - Validate: start < end, duration 1-480 minutes
    - Prevent modification after start datetime
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8_

  - [ ]* 15.2 Write unit tests for ujian management
    - Test createUjian dengan valid dan invalid data
    - Test date validation (start < end)
    - Test duration validation (1-480 minutes)
    - Test modification prevention after start
    - _Requirements: 6.5, 6.6, 6.7, 6.8_

- [ ] 16. Implement Guru Module - Results Viewing
  - [ ] 16.1 Create results viewing functions in Guru.gs
    - Implement getHasilByUjian(ujianId) dengan filters
    - Implement getDetailedAnswers(hasilId)
    - Implement getUjianStatistics(ujianId) untuk avg, highest, lowest, pass rate
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [ ] 17. Create Guru Dashboard (guru.html)
  - [ ] 17.1 Build guru page structure
    - Create HTML structure dengan navigation bar
    - Add sections: Soal Bank, Ujian Management, Results
    - Use Bootstrap 5 components (tables, modals, cards)
    - _Requirements: 2.2, 29.1, 29.2, 29.3, 29.4, 29.5, 29.6_
  
  - [ ] 17.2 Implement soal management UI
    - Add soal list table dengan filter by subject dan difficulty
    - Add create/edit soal modal forms dengan 5 options
    - Add import soal button dengan file upload
    - Add delete confirmation dialogs
    - Wire up client-side calls ke Guru.gs soal functions
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 5.1, 29.7_
  
  - [ ] 17.3 Implement ujian management UI
    - Add ujian list table
    - Add create/edit ujian modal dengan soal selection
    - Add configuration options: random order, anti-cheat, passing score
    - Add date/time pickers untuk start dan end datetime
    - Wire up client-side calls ke Guru.gs ujian functions
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.7_
  
  - [ ] 17.4 Implement results viewing UI
    - Add hasil list table dengan filters
    - Add detailed view modal untuk student answers
    - Add statistics cards untuk ujian performance
    - Add export buttons untuk PDF dan Excel
    - Wire up client-side calls ke results functions
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 17.1, 18.1_

- [ ] 18. Checkpoint - Test guru module
  - Ensure soal management, ujian creation, and results viewing work correctly, ask the user if questions arise.


### Phase 5: Siswa Module Implementation

- [ ] 19. Implement Siswa Module - Dashboard Functions
  - [ ] 19.1 Create dashboard functions in Siswa.gs
    - Implement getAvailableUjian(siswaId) untuk ujian dalam time window
    - Implement getCompletedUjian(siswaId) dengan scores
    - Implement resumeUjian(siswaId, ujianId) untuk continue ujian
    - Check time window: current_time BETWEEN start_datetime AND end_datetime
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

- [ ] 20. Implement Siswa Module - Ujian Engine Core
  - [ ] 20.1 Create ujian engine functions in Siswa.gs
    - Implement startUjian(siswaId, ujianId) untuk initialize ujian
    - Return ujianData, soalList (dengan random order jika enabled), startTime, duration
    - Create hasil record dengan empty answers
    - _Requirements: 7.1, 7.3, 6.3_
  
  - [ ] 20.2 Implement answer handling functions
    - Implement saveAnswer(siswaId, ujianId, soalId, answer) untuk real-time saving
    - Update hasil.answers JSON dengan merge logic
    - _Requirements: 11.1, 11.2_
  
  - [ ] 20.3 Implement submission functions
    - Implement submitUjian(siswaId, ujianId, answers) untuk manual submit
    - Implement autoSubmitUjian(siswaId, ujianId) untuk time expiry atau 3 warnings
    - Calculate score menggunakan Utils.calculateScore()
    - Store score, percentage, pass_fail_status ke hasil sheet
    - _Requirements: 11.3, 11.4, 11.5, 11.6, 12.1, 12.2, 12.3, 12.4, 12.5, 12.6_

- [ ] 21. Implement Siswa Module - Violation Tracking
  - [ ] 21.1 Create violation tracking functions in Siswa.gs
    - Implement logViolation(siswaId, ujianId, violationType, details)
    - Implement incrementWarning(siswaId, ujianId) dengan 3-strike logic
    - Return warningCount dan shouldAutoSubmit flag
    - Log violations ke log_aktivitas sheet
    - Update hasil.violation_count
    - _Requirements: 8.3, 8.4, 9.2, 9.4, 20.3_
  
  - [ ]* 21.2 Write unit tests for violation tracking
    - Test logViolation logging
    - Test incrementWarning counter
    - Test auto-submit trigger at 3 warnings
    - _Requirements: 8.4, 9.5_


- [ ] 22. Implement Siswa Module - Results and Exam Card
  - [ ] 22.1 Create results viewing functions in Siswa.gs
    - Implement getHasilBySiswa(siswaId) untuk completed ujian
    - Implement getDetailedHasil(hasilId) untuk detailed answers
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_
  
  - [ ] 22.2 Create exam card generation function
    - Implement generateExamCard(siswaId, ujianId) untuk printable card
    - Include siswa info, ujian details, QR code
    - Format untuk A4 paper size
    - _Requirements: 19.1, 19.2, 19.3, 19.4, 19.5_

- [ ] 23. Create Siswa Dashboard (siswa.html)
  - [ ] 23.1 Build siswa page structure
    - Create HTML structure dengan navigation bar
    - Add sections: Available Ujian, Completed Ujian, Results
    - Use Bootstrap 5 components (cards, tables, badges)
    - _Requirements: 2.4, 29.1, 29.2, 29.3, 29.4, 29.5, 29.6_
  
  - [ ] 23.2 Implement available ujian UI
    - Add ujian cards dengan title, description, duration, time remaining
    - Add "Start Ujian" button dengan time window validation
    - Add "Resume Ujian" button untuk incomplete ujian
    - Wire up client-side calls ke Siswa.gs dashboard functions
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.6_
  
  - [ ] 23.3 Implement completed ujian UI
    - Add completed ujian table dengan scores dan pass/fail status
    - Add "View Details" button untuk detailed results
    - Add "Print Exam Card" button
    - Wire up client-side calls ke results functions
    - _Requirements: 7.5, 15.1, 15.2, 19.1_

- [ ] 24. Create Quiz Engine Page (ujian.html)
  - [ ] 24.1 Build quiz engine page structure
    - Create HTML structure dengan timer display
    - Add question container dengan navigation buttons
    - Add answer options (radio buttons untuk A-E)
    - Add warning counter display
    - Add submit button
    - Use Bootstrap 5 components
    - _Requirements: 8.5, 11.1, 29.1, 29.2, 29.3_

  - [ ] 24.2 Implement fullscreen enforcement
    - Request fullscreen mode on ujian start
    - Prevent ujian start jika fullscreen declined
    - Detect fullscreen exit events
    - Call incrementWarning() dan logViolation() on exit
    - Display warning alert dengan SweetAlert2
    - Auto-submit at 3 warnings
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_
  
  - [ ] 24.3 Implement tab switching detection
    - Add event listeners untuk visibilitychange dan blur events
    - Call incrementWarning() dan logViolation() on tab switch
    - Display warning alert dengan SweetAlert2
    - Auto-submit at 3 warnings
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_
  
  - [ ] 24.4 Implement copy-paste and keyboard blocking
    - Disable copy operations (Ctrl+C, Cmd+C, right-click copy)
    - Disable paste operations (Ctrl+V, Cmd+V, right-click paste)
    - Disable right-click context menu
    - Disable text selection on question text
    - Disable keyboard shortcuts: Ctrl+A, Ctrl+X, Ctrl+S, Ctrl+P, F12, Ctrl+Shift+I, Ctrl+U
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  
  - [ ] 24.5 Implement quiz engine logic
    - Load soal dari startUjian() response
    - Display questions dengan navigation (previous/next)
    - Save answers real-time menggunakan saveAnswer()
    - Implement countdown timer dengan auto-submit on expiry
    - Implement manual submit dengan confirmation dialog
    - Handle submission response dan redirect ke results
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6_

- [ ] 25. Checkpoint - Test siswa module and quiz engine
  - Ensure dashboard, quiz engine, anti-cheat features, and results viewing work correctly, ask the user if questions arise.

### Phase 6: Pengawas Module Implementation

- [ ] 26. Implement Pengawas Module - Monitoring Functions
  - [ ] 26.1 Create monitoring functions in Pengawas.gs
    - Implement getActiveExams() untuk list active ujian
    - Implement getActiveParticipants(ujianId) untuk real-time participant list
    - Return siswaId, siswaName, ujianTitle, startTime, elapsedTime, warningCount, status
    - Implement getViolationHistory(siswaId, ujianId) dari log_aktivitas
    - _Requirements: 13.1, 13.2, 13.5_

  - [ ] 26.2 Implement manual termination function
    - Implement manuallyTerminateExam(siswaId, ujianId, reason)
    - Force submit ujian untuk siswa tertentu
    - Log termination ke audit trail
    - _Requirements: 13.6_
  
  - [ ] 26.3 Create auto-refresh data function
    - Implement getMonitoringData() untuk combined data
    - Return activeParticipants dan recentViolations
    - Optimize query performance untuk 10-second refresh
    - _Requirements: 13.3, 13.4_

- [ ] 27. Create Pengawas Dashboard (pengawas.html)
  - [ ] 27.1 Build pengawas page structure
    - Create HTML structure dengan navigation bar
    - Add sections: Active Exams, Active Participants, Violation History
    - Use Bootstrap 5 components (tables, badges, alerts)
    - _Requirements: 2.3, 29.1, 29.2, 29.3, 29.4, 29.5, 29.6_
  
  - [ ] 27.2 Implement real-time monitoring UI
    - Add active participants table dengan auto-refresh (10 seconds)
    - Display siswa info, elapsed time, warning count, status
    - Highlight violations dengan color coding
    - Add "View Violations" button untuk detailed history
    - Add "Terminate Exam" button dengan confirmation
    - Wire up client-side calls ke Pengawas.gs functions
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6_
  
  - [ ]* 27.3 Write integration tests for monitoring
    - Test auto-refresh mechanism
    - Test violation highlighting
    - Test manual termination flow
    - _Requirements: 13.3, 13.4, 13.6_

- [ ] 28. Checkpoint - Test pengawas module
  - Ensure real-time monitoring, violation tracking, and manual termination work correctly, ask the user if questions arise.

### Phase 7: Role-Based Access Control and Routing

- [ ] 29. Implement role-based access control
  - [ ] 29.1 Create routing logic in Code.gs
    - Implement doGet() untuk handle web app requests
    - Check session validity menggunakan validateSession()
    - Route ke appropriate page based on role
    - Redirect unauthenticated users ke login page
    - _Requirements: 1.5, 2.1, 2.2, 2.3, 2.4_

  - [ ] 29.2 Implement authorization checks
    - Create checkAuthorization(sessionId, requiredRole) function
    - Deny access dan display error untuk unauthorized requests
    - _Requirements: 2.5_
  
  - [ ]* 29.3 Write integration tests for RBAC
    - Test routing untuk each role
    - Test unauthorized access denial
    - Test session expiration redirect
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 22.3_

### Phase 8: UI Consistency and Responsive Design

- [ ] 30. Implement responsive design across all pages
  - [ ] 30.1 Apply responsive layout to all HTML pages
    - Use Bootstrap 5 grid system (container, row, col)
    - Test layout pada desktop (1920x1080), tablet (768x1024), mobile (375x667)
    - Ensure minimum touch target size 44x44 pixels untuk mobile
    - _Requirements: 23.1, 23.2, 23.3, 23.4, 23.5_
  
  - [ ] 30.2 Ensure UI consistency
    - Apply consistent color scheme (primary, danger, success)
    - Use Poppins font dari Google Fonts
    - Use Font Awesome 6 icons consistently
    - Use SweetAlert2 untuk all confirmations dan notifications
    - Add navigation bar dengan user name dan role
    - _Requirements: 29.1, 29.2, 29.3, 29.4, 29.5, 29.6, 29.7_

### Phase 9: Error Handling and Performance Optimization

- [ ] 31. Implement comprehensive error handling
  - [ ] 31.1 Add error handling to all backend functions
    - Wrap functions dengan try-catch blocks
    - Display user-friendly error messages dengan SweetAlert2
    - Log errors dengan stack trace, userId, timestamp
    - Prevent sensitive information dari error messages
    - _Requirements: 27.1, 27.2, 27.3, 27.4, 27.5_
  
  - [ ]* 31.2 Write error handling tests
    - Test error messages untuk common failures
    - Test error logging
    - Test sensitive information filtering
    - _Requirements: 27.1, 27.4, 27.5_

- [ ] 32. Optimize performance
  - [ ] 32.1 Implement performance optimizations
    - Add caching untuk frequently accessed data
    - Optimize database queries dengan proper indexing
    - Implement batch operations untuk answer saving
    - Optimize monitoring queries untuk 10-second refresh
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5_

  - [ ]* 32.2 Write performance tests
    - Test response time under normal load
    - Test concurrent user handling (100 users)
    - Test large dataset queries (10,000 soal, 50,000 hasil)
    - _Requirements: 24.1, 24.2, 24.4, 24.5_

### Phase 10: Deployment and Final Integration

- [ ] 33. Configure deployment settings
  - [ ] 33.1 Setup Google Apps Script Web App deployment
    - Configure execute as: Owner account
    - Configure access: Anyone (public URL)
    - Create initial deployment version
    - Test HTTPS URL access
    - _Requirements: 30.1, 30.2, 30.3, 30.4, 30.5_
  
  - [ ] 33.2 Setup backup and recovery
    - Verify Google Spreadsheet version history (30 days retention)
    - Test manual backup creation
    - Test data restore dari version history
    - _Requirements: 26.1, 26.3, 26.4_

- [ ] 34. Create initial admin user
  - [ ] 34.1 Seed database dengan admin account
    - Create admin user record di users sheet
    - Hash password menggunakan hashPassword()
    - Verify admin can login dan access admin dashboard
    - _Requirements: 1.1, 1.3, 2.1, 3.1_

- [ ] 35. Final integration testing
  - [ ]* 35.1 Test complete user workflows
    - Test Admin workflow: create users, view statistics, export reports
    - Test Guru workflow: create soal, create ujian, view results
    - Test Pengawas workflow: monitor active exams, view violations
    - Test Siswa workflow: take ujian dengan anti-cheat, view results
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  
  - [ ]* 35.2 Test cross-module integration
    - Test ujian creation → siswa takes ujian → guru views results
    - Test violation detection → pengawas monitoring → auto-submit
    - Test audit trail logging across all modules
    - _Requirements: 20.1, 20.2, 20.3_

- [ ] 36. Final checkpoint - System ready for production
  - Ensure all modules integrated, all tests pass, deployment configured, ask the user if questions arise.

## Notes

- **Optional Tasks**: Tasks marked with `*` are optional testing tasks that can be skipped for faster MVP delivery
- **Requirements Traceability**: Each task explicitly references requirements for full coverage
- **Incremental Development**: Tasks build on each other, with checkpoints for validation
- **Property-Based Tests**: Core utility functions (validation, scoring, hashing) have property tests for universal correctness
- **Unit Tests**: Module-specific logic has unit tests for specific examples and edge cases
- **Integration Tests**: End-to-end workflows have integration tests for system-level validation

- **Technology Stack**: Google Apps Script (JavaScript), Google Spreadsheet, HTML5, Bootstrap 5
- **Anti-Cheat Features**: Fullscreen enforcement, tab switching detection, copy-paste blocking implemented in Phase 5
- **Real-Time Features**: Monitoring auto-refresh (10 seconds), real-time answer saving implemented with performance optimization
- **Export Features**: PDF and Excel export for reports, exam card printing with QR code
- **Security**: Password hashing (SHA-256), session management (8 hours), input sanitization, audit trail logging

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": ["1"]
    },
    {
      "id": 1,
      "tasks": ["2.1", "2.3", "2.4", "2.5", "3.1"]
    },
    {
      "id": 2,
      "tasks": ["2.2", "3.2", "5.1"]
    },
    {
      "id": 3,
      "tasks": ["5.2", "5.3", "5.4", "5.5"]
    },
    {
      "id": 4,
      "tasks": ["6.1", "6.2"]
    },
    {
      "id": 5,
      "tasks": ["8.1", "9.1", "10.1"]
    },
    {
      "id": 6,
      "tasks": ["8.2", "11.1"]
    },
    {
      "id": 7,
      "tasks": ["11.2", "11.3", "11.4"]
    },
    {
      "id": 8,
      "tasks": ["13.1", "14.1", "15.1", "16.1"]
    },
    {
      "id": 9,
      "tasks": ["13.2", "14.2", "15.2", "17.1"]
    },
    {
      "id": 10,
      "tasks": ["17.2", "17.3", "17.4"]
    },
    {
      "id": 11,
      "tasks": ["19.1", "20.1"]
    },
    {
      "id": 12,
      "tasks": ["20.2", "20.3", "21.1", "22.1", "22.2"]
    },
    {
      "id": 13,
      "tasks": ["21.2", "23.1"]
    },
    {
      "id": 14,
      "tasks": ["23.2", "23.3", "24.1"]
    },
    {
      "id": 15,
      "tasks": ["24.2", "24.3", "24.4", "24.5"]
    },
    {
      "id": 16,
      "tasks": ["26.1", "26.2", "26.3"]
    },
    {
      "id": 17,
      "tasks": ["27.1", "27.2"]
    },
    {
      "id": 18,
      "tasks": ["27.3", "29.1", "29.2"]
    },
    {
      "id": 19,
      "tasks": ["29.3", "30.1", "30.2"]
    },
    {
      "id": 20,
      "tasks": ["31.1"]
    },
    {
      "id": 21,
      "tasks": ["31.2", "32.1"]
    },
    {
      "id": 22,
      "tasks": ["32.2", "33.1", "33.2"]
    },
    {
      "id": 23,
      "tasks": ["34.1"]
    },
    {
      "id": 24,
      "tasks": ["35.1", "35.2"]
    }
  ]
}
```
