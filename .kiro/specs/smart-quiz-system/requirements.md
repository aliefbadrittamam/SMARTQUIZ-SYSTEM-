# Requirements Document

## Introduction

Smart Quiz System adalah aplikasi web berbasis Computer-Based Testing (CBT) yang dibangun menggunakan Google Apps Script sebagai backend dan Google Spreadsheet sebagai database. Sistem ini dirancang untuk evaluasi pembelajaran digital di sekolah dan perguruan tinggi dengan fitur anti-kecurangan yang komprehensif.

Sistem ini mendukung empat role pengguna: Admin (mengelola sistem), Guru (membuat soal dan ujian), Pengawas (monitoring real-time), dan Siswa (mengerjakan ujian). Teknologi stack meliputi Google Apps Script (.gs files), Google Spreadsheet (database), HTML5, Bootstrap 5, JavaScript, Chart.js, SweetAlert2, Font Awesome 6, dan Google Fonts (Poppins).

## Glossary

- **System**: Smart Quiz System secara keseluruhan
- **Authentication_Module**: Modul yang menangani login, session management, dan logout
- **Admin_Module**: Modul untuk manajemen user, soal, statistik, dan export
- **Guru_Module**: Modul untuk CRUD soal, membuat ujian, dan melihat hasil
- **Pengawas_Module**: Modul untuk monitoring real-time dan deteksi kecurangan
- **Siswa_Module**: Modul untuk dashboard siswa dan engine ujian
- **Quiz_Engine**: Komponen yang menjalankan ujian dengan fitur anti-kecurangan
- **Database**: Google Spreadsheet yang berfungsi sebagai database dengan multiple sheets
- **Session**: Data sesi pengguna yang tersimpan untuk autentikasi
- **User**: Pengguna sistem (Admin, Guru, Pengawas, atau Siswa)
- **Soal**: Pertanyaan ujian yang tersimpan di bank soal
- **Ujian**: Konfigurasi ujian yang dijadwalkan dengan soal-soal tertentu
- **Hasil**: Data jawaban dan nilai ujian siswa
- **Violation**: Pelanggaran aturan ujian yang terdeteksi oleh sistem anti-kecurangan
- **Warning**: Peringatan yang diberikan kepada siswa saat melakukan violation
- **Fullscreen_Mode**: Mode tampilan penuh layar yang wajib selama ujian
- **Tab_Switching**: Perpindahan tab browser yang dideteksi sebagai violation
- **Concurrent_User**: Pengguna yang mengakses sistem secara bersamaan
- **Response_Time**: Waktu yang dibutuhkan sistem untuk merespons request
- **Audit_Trail**: Log aktivitas pengguna yang tersimpan di sheet log_aktivitas

## Requirements

### Requirement 1: User Authentication

**User Story:** As a User, I want to login with my credentials, so that I can access the system according to my role.

#### Acceptance Criteria

1. WHEN a User submits valid credentials, THE Authentication_Module SHALL create a Session and redirect to the appropriate dashboard
2. WHEN a User submits invalid credentials, THE Authentication_Module SHALL display an error message and remain on the login page
3. THE Authentication_Module SHALL hash passwords before storing them in the Database
4. WHEN a User logs out, THE Authentication_Module SHALL destroy the Session and redirect to the login page
5. WHEN an unauthenticated User attempts to access a protected page, THE Authentication_Module SHALL redirect to the login page

### Requirement 2: Role-Based Access Control

**User Story:** As a System Administrator, I want users to have different access levels, so that each role can only access their authorized features.

#### Acceptance Criteria

1. WHEN a User with Admin role logs in, THE System SHALL display the Admin dashboard with access to user management, soal management, statistics, and export features
2. WHEN a User with Guru role logs in, THE System SHALL display the Guru dashboard with access to soal CRUD, ujian creation, and hasil viewing features
3. WHEN a User with Pengawas role logs in, THE System SHALL display the Pengawas dashboard with access to real-time monitoring and violation detection features
4. WHEN a User with Siswa role logs in, THE System SHALL display the Siswa dashboard with access to available ujian and hasil viewing features
5. WHEN a User attempts to access a feature not authorized for their role, THE System SHALL deny access and display an error message

### Requirement 3: User Management

**User Story:** As an Admin, I want to manage user accounts, so that I can control who has access to the system.

#### Acceptance Criteria

1. THE Admin_Module SHALL allow Admin to create new User accounts with username, password, full name, email, and role
2. THE Admin_Module SHALL allow Admin to update existing User account information
3. THE Admin_Module SHALL allow Admin to delete User accounts
4. THE Admin_Module SHALL display a list of all User accounts with filtering by role
5. WHEN Admin creates or updates a User, THE Admin_Module SHALL validate that the username is unique
6. WHEN Admin creates or updates a User, THE Admin_Module SHALL validate that the email format is valid

### Requirement 4: Soal Bank Management

**User Story:** As a Guru, I want to create and manage soal, so that I can build a question bank for ujian.

#### Acceptance Criteria

1. THE Guru_Module SHALL allow Guru to create new Soal with question text, answer options (A, B, C, D, E), correct answer, subject, difficulty level, and points
2. THE Guru_Module SHALL allow Guru to update existing Soal information
3. THE Guru_Module SHALL allow Guru to delete Soal that are not used in any active Ujian
4. THE Guru_Module SHALL display a list of all Soal created by the Guru with filtering by subject and difficulty level
5. THE Guru_Module SHALL validate that each Soal has at least 2 answer options and exactly one correct answer
6. THE Admin_Module SHALL allow Admin to view and manage all Soal from all Guru

### Requirement 5: Soal Import from File

**User Story:** As a Guru, I want to import soal from Excel or CSV files, so that I can quickly add multiple questions to the bank.

#### Acceptance Criteria

1. WHEN a Guru uploads a valid Excel or CSV file with soal data, THE Guru_Module SHALL parse the file and create Soal records in the Database
2. WHEN a Guru uploads a file with invalid format, THE Guru_Module SHALL display an error message with details of the validation errors
3. THE Guru_Module SHALL validate that each row in the import file contains required fields: question text, answer options, correct answer, subject, difficulty level, and points
4. WHEN the import process completes successfully, THE Guru_Module SHALL display a summary showing the number of Soal imported
5. IF a Soal in the import file has duplicate question text, THE Guru_Module SHALL skip the duplicate and log it in the import summary

### Requirement 6: Ujian Creation and Configuration

**User Story:** As a Guru, I want to create and configure ujian, so that students can take assessments.

#### Acceptance Criteria

1. THE Guru_Module SHALL allow Guru to create new Ujian with title, description, start datetime, end datetime, duration in minutes, and passing score percentage
2. THE Guru_Module SHALL allow Guru to select Soal from the bank to include in the Ujian
3. THE Guru_Module SHALL allow Guru to set the order of Soal (sequential or random)
4. THE Guru_Module SHALL allow Guru to enable or disable anti-kecurangan features for the Ujian
5. THE Guru_Module SHALL validate that start datetime is before end datetime
6. THE Guru_Module SHALL validate that duration is greater than zero and less than or equal to 480 minutes
7. THE Guru_Module SHALL allow Guru to update Ujian configuration before the start datetime
8. THE Guru_Module SHALL prevent Guru from modifying Ujian after the start datetime

### Requirement 7: Ujian Availability for Students

**User Story:** As a Siswa, I want to see available ujian, so that I can take assessments during the scheduled time.

#### Acceptance Criteria

1. THE Siswa_Module SHALL display a list of Ujian that are currently within the start and end datetime range
2. THE Siswa_Module SHALL display Ujian details including title, description, duration, number of questions, and remaining time
3. THE Siswa_Module SHALL prevent Siswa from starting an Ujian before the start datetime
4. THE Siswa_Module SHALL prevent Siswa from starting an Ujian after the end datetime
5. WHEN a Siswa has already completed an Ujian, THE Siswa_Module SHALL display the Ujian as completed with the score
6. WHEN a Siswa has started but not completed an Ujian, THE Siswa_Module SHALL allow the Siswa to resume the Ujian

### Requirement 8: Quiz Engine - Fullscreen Enforcement

**User Story:** As a Pengawas, I want students to take ujian in fullscreen mode, so that I can minimize opportunities for cheating.

#### Acceptance Criteria

1. WHEN a Siswa starts an Ujian with anti-kecurangan enabled, THE Quiz_Engine SHALL request Fullscreen_Mode
2. WHEN a Siswa declines Fullscreen_Mode, THE Quiz_Engine SHALL prevent the Ujian from starting and display a message
3. WHILE an Ujian is in progress, IF the Siswa exits Fullscreen_Mode, THE Quiz_Engine SHALL increment the Warning counter and log a Violation
4. WHEN the Warning counter reaches 3, THE Quiz_Engine SHALL automatically submit the Ujian and display a violation message
5. THE Quiz_Engine SHALL display the current Warning count to the Siswa during the Ujian

### Requirement 9: Quiz Engine - Tab Switching Detection

**User Story:** As a Pengawas, I want to detect when students switch tabs during ujian, so that I can identify potential cheating attempts.

#### Acceptance Criteria

1. WHILE an Ujian is in progress, WHEN a Siswa switches to another browser tab or window, THE Quiz_Engine SHALL detect the Tab_Switching event
2. WHEN Tab_Switching is detected, THE Quiz_Engine SHALL increment the Warning counter and log a Violation with timestamp
3. WHEN Tab_Switching is detected, THE Quiz_Engine SHALL display a warning alert to the Siswa
4. THE Quiz_Engine SHALL record each Tab_Switching event in the Database with Siswa ID, Ujian ID, violation type, and timestamp
5. WHEN the Warning counter reaches 3 due to Tab_Switching, THE Quiz_Engine SHALL automatically submit the Ujian

### Requirement 10: Quiz Engine - Copy-Paste and Right-Click Blocking

**User Story:** As a Pengawas, I want to prevent students from copying questions or pasting answers, so that I can maintain exam integrity.

#### Acceptance Criteria

1. WHILE an Ujian is in progress, THE Quiz_Engine SHALL disable copy operations (Ctrl+C, Cmd+C, right-click copy)
2. WHILE an Ujian is in progress, THE Quiz_Engine SHALL disable paste operations (Ctrl+V, Cmd+V, right-click paste)
3. WHILE an Ujian is in progress, THE Quiz_Engine SHALL disable right-click context menu
4. WHILE an Ujian is in progress, THE Quiz_Engine SHALL disable text selection on question text
5. WHILE an Ujian is in progress, THE Quiz_Engine SHALL disable keyboard shortcuts: Ctrl+A, Ctrl+X, Ctrl+S, Ctrl+P, F12, Ctrl+Shift+I, Ctrl+U

### Requirement 11: Quiz Engine - Answer Submission

**User Story:** As a Siswa, I want to submit my answers, so that my ujian can be scored.

#### Acceptance Criteria

1. WHILE an Ujian is in progress, THE Quiz_Engine SHALL allow Siswa to select answers for each Soal
2. THE Quiz_Engine SHALL save Siswa answers to the Database in real-time as they are selected
3. WHEN a Siswa clicks the submit button, THE Quiz_Engine SHALL prompt for confirmation before submitting
4. WHEN a Siswa confirms submission, THE Quiz_Engine SHALL save all answers to the Database and mark the Ujian as completed
5. WHEN the Ujian duration expires, THE Quiz_Engine SHALL automatically submit all answers without confirmation
6. WHEN an Ujian is submitted (manually or automatically), THE Quiz_Engine SHALL calculate the score and store it in the Hasil sheet

### Requirement 12: Auto Scoring

**User Story:** As a Guru, I want ujian to be scored automatically, so that students receive immediate feedback.

#### Acceptance Criteria

1. WHEN an Ujian is submitted, THE System SHALL compare each Siswa answer with the correct answer from the Soal
2. FOR EACH correct answer, THE System SHALL add the Soal points to the total score
3. THE System SHALL calculate the percentage score as (total points earned / total possible points) × 100
4. THE System SHALL determine pass or fail status by comparing percentage score with the passing score threshold
5. THE System SHALL store the total score, percentage score, and pass/fail status in the Hasil sheet
6. THE System SHALL make the score immediately available to the Siswa after submission

### Requirement 13: Real-Time Monitoring

**User Story:** As a Pengawas, I want to monitor students during ujian in real-time, so that I can detect and respond to violations.

#### Acceptance Criteria

1. THE Pengawas_Module SHALL display a list of all Siswa currently taking an Ujian
2. FOR EACH Siswa in the list, THE Pengawas_Module SHALL display: name, Ujian title, start time, elapsed time, Warning count, and status
3. THE Pengawas_Module SHALL refresh the monitoring data automatically every 10 seconds
4. WHEN a Violation occurs, THE Pengawas_Module SHALL highlight the Siswa entry and display the violation type
5. THE Pengawas_Module SHALL allow Pengawas to view detailed Violation history for each Siswa
6. THE Pengawas_Module SHALL allow Pengawas to manually terminate a Siswa's Ujian if necessary

### Requirement 14: Results Viewing for Guru

**User Story:** As a Guru, I want to view student results, so that I can evaluate learning outcomes.

#### Acceptance Criteria

1. THE Guru_Module SHALL display a list of all Hasil for Ujian created by the Guru
2. THE Guru_Module SHALL allow filtering Hasil by Ujian, Siswa, date range, and pass/fail status
3. FOR EACH Hasil, THE Guru_Module SHALL display: Siswa name, Ujian title, score, percentage, pass/fail status, submission time, and violation count
4. THE Guru_Module SHALL allow Guru to view detailed answers for each Siswa's Ujian
5. THE Guru_Module SHALL display statistics for each Ujian including: average score, highest score, lowest score, pass rate, and total participants

### Requirement 15: Results Viewing for Siswa

**User Story:** As a Siswa, I want to view my results, so that I can see my performance.

#### Acceptance Criteria

1. THE Siswa_Module SHALL display a list of all completed Ujian with scores
2. FOR EACH completed Ujian, THE Siswa_Module SHALL display: Ujian title, score, percentage, pass/fail status, and submission time
3. THE Siswa_Module SHALL allow Siswa to view detailed results showing which questions were answered correctly or incorrectly
4. WHERE the Guru has enabled answer review, THE Siswa_Module SHALL display the correct answers for incorrectly answered questions
5. THE Siswa_Module SHALL display the Siswa's violation count for each Ujian

### Requirement 16: Statistics Dashboard for Admin

**User Story:** As an Admin, I want to view system-wide statistics, so that I can monitor system usage and performance.

#### Acceptance Criteria

1. THE Admin_Module SHALL display total counts of User, Soal, Ujian, and Hasil
2. THE Admin_Module SHALL display a chart showing Ujian participation over time using Chart.js
3. THE Admin_Module SHALL display a chart showing average scores by subject using Chart.js
4. THE Admin_Module SHALL display a chart showing pass/fail rate distribution using Chart.js
5. THE Admin_Module SHALL allow Admin to filter statistics by date range
6. THE Admin_Module SHALL display the most active Guru and Siswa based on activity counts

### Requirement 17: Export Reports to PDF

**User Story:** As a Guru, I want to export results to PDF, so that I can share printed reports.

#### Acceptance Criteria

1. THE Guru_Module SHALL allow Guru to export Hasil for a specific Ujian to PDF format
2. THE PDF report SHALL include: Ujian title, date, list of participants with scores, statistics summary, and Guru name
3. THE PDF report SHALL include a chart showing score distribution
4. WHEN Guru requests PDF export, THE System SHALL generate the PDF and provide a download link
5. THE Admin_Module SHALL allow Admin to export system-wide statistics to PDF format

### Requirement 18: Export Reports to Excel

**User Story:** As a Guru, I want to export results to Excel, so that I can perform further analysis.

#### Acceptance Criteria

1. THE Guru_Module SHALL allow Guru to export Hasil for a specific Ujian to Excel format
2. THE Excel file SHALL include columns: Siswa name, Siswa ID, score, percentage, pass/fail status, submission time, violation count
3. THE Excel file SHALL include a summary sheet with statistics: average score, highest score, lowest score, pass rate
4. WHEN Guru requests Excel export, THE System SHALL generate the Excel file and provide a download link
5. THE Admin_Module SHALL allow Admin to export all User data to Excel format

### Requirement 19: Exam Card Printing

**User Story:** As a Siswa, I want to print my exam card, so that I have a physical reference for my ujian schedule.

#### Acceptance Criteria

1. THE Siswa_Module SHALL allow Siswa to generate an exam card for upcoming Ujian
2. THE exam card SHALL include: Siswa name, Siswa ID, Ujian title, date, time, duration, and room/location if specified
3. THE exam card SHALL include a QR code containing the Siswa ID and Ujian ID
4. WHEN Siswa requests exam card printing, THE System SHALL generate a printable HTML page with proper formatting
5. THE exam card SHALL be formatted for standard A4 paper size

### Requirement 20: Audit Trail Logging

**User Story:** As an Admin, I want all user activities to be logged, so that I can audit system usage and investigate issues.

#### Acceptance Criteria

1. WHEN a User logs in, THE System SHALL log the event with User ID, username, role, timestamp, and IP address
2. WHEN a User performs a create, update, or delete operation, THE System SHALL log the event with User ID, action type, entity type, entity ID, and timestamp
3. WHEN a Violation occurs during an Ujian, THE System SHALL log the event with Siswa ID, Ujian ID, violation type, and timestamp
4. THE Admin_Module SHALL allow Admin to view and filter the audit trail by User, action type, entity type, and date range
5. THE System SHALL retain audit trail logs for at least 365 days

### Requirement 21: Input Validation

**User Story:** As a System Administrator, I want all user inputs to be validated, so that the system is protected from invalid data and security threats.

#### Acceptance Criteria

1. WHEN a User submits a form, THE System SHALL validate that all required fields are not empty
2. WHEN a User submits a form with text input, THE System SHALL sanitize the input to prevent XSS attacks
3. WHEN a User submits a form with numeric input, THE System SHALL validate that the input is a valid number within acceptable range
4. WHEN a User submits a form with email input, THE System SHALL validate that the email format matches the standard email pattern
5. WHEN a User submits a form with date input, THE System SHALL validate that the date format is valid and the date is within acceptable range
6. IF validation fails, THE System SHALL display specific error messages indicating which fields are invalid and why

### Requirement 22: Session Management

**User Story:** As a System Administrator, I want user sessions to be managed securely, so that unauthorized access is prevented.

#### Acceptance Criteria

1. WHEN a User logs in successfully, THE Authentication_Module SHALL create a Session with a unique session ID and expiration time of 8 hours
2. WHEN a User makes a request, THE System SHALL validate that the Session exists and has not expired
3. WHEN a Session expires, THE System SHALL redirect the User to the login page and display a session expired message
4. WHEN a User logs out, THE Authentication_Module SHALL invalidate the Session immediately
5. THE System SHALL prevent multiple concurrent sessions for the same User account

### Requirement 23: Responsive Design

**User Story:** As a User, I want the system to work on different devices, so that I can access it from desktop, tablet, or mobile.

#### Acceptance Criteria

1. THE System SHALL render properly on desktop screens with resolution 1920x1080 and above
2. THE System SHALL render properly on tablet screens with resolution 768x1024 and above
3. THE System SHALL render properly on mobile screens with resolution 375x667 and above
4. THE System SHALL use responsive Bootstrap 5 grid layout that adapts to screen size
5. THE System SHALL ensure that all interactive elements (buttons, forms, links) are easily clickable on touch devices with minimum touch target size of 44x44 pixels

### Requirement 24: Performance Requirements

**User Story:** As a User, I want the system to respond quickly, so that I can work efficiently.

#### Acceptance Criteria

1. WHEN a User submits a request, THE System SHALL respond within 3 seconds under normal load conditions
2. THE System SHALL support at least 100 Concurrent_User without performance degradation
3. WHEN a page loads, THE System SHALL display the main content within 2 seconds
4. WHEN the Database contains 10,000 Soal records, THE System SHALL return search results within 3 seconds
5. WHEN the Database contains 50,000 Hasil records, THE System SHALL generate statistics within 5 seconds

### Requirement 25: System Availability

**User Story:** As a User, I want the system to be available when I need it, so that I can access it reliably.

#### Acceptance Criteria

1. THE System SHALL maintain 99% uptime measured monthly
2. WHEN Google Apps Script infrastructure is available, THE System SHALL be accessible
3. WHEN scheduled maintenance is required, THE Admin SHALL notify all User at least 24 hours in advance
4. IF the System becomes unavailable, THE System SHALL display a maintenance page with estimated restoration time
5. THE System SHALL automatically recover from transient errors without requiring manual intervention

### Requirement 26: Data Backup and Recovery

**User Story:** As an Admin, I want data to be backed up regularly, so that I can recover from data loss.

#### Acceptance Criteria

1. THE System SHALL leverage Google Spreadsheet's automatic version history for data backup
2. THE Admin_Module SHALL allow Admin to create manual backup copies of the Database
3. THE Admin_Module SHALL allow Admin to restore data from a previous version using Google Spreadsheet version history
4. THE System SHALL retain version history for at least 30 days
5. WHEN a restore operation is performed, THE System SHALL log the event in the audit trail with Admin ID and timestamp

### Requirement 27: Error Handling

**User Story:** As a User, I want clear error messages when something goes wrong, so that I understand what happened and what to do next.

#### Acceptance Criteria

1. WHEN an error occurs, THE System SHALL display a user-friendly error message using SweetAlert2
2. THE error message SHALL describe what went wrong in clear, non-technical language
3. WHERE applicable, THE error message SHALL provide guidance on how to resolve the issue
4. WHEN a critical error occurs, THE System SHALL log the error details including stack trace, User ID, and timestamp
5. THE System SHALL prevent sensitive information (passwords, session IDs, internal paths) from being displayed in error messages

### Requirement 28: Database Schema Integrity

**User Story:** As a System Administrator, I want the database structure to be consistent, so that data integrity is maintained.

#### Acceptance Criteria

1. THE Database SHALL contain exactly five sheets: users, soal, ujian, hasil, and log_aktivitas
2. THE users sheet SHALL contain columns: id, username, password_hash, full_name, email, role, created_at, updated_at
3. THE soal sheet SHALL contain columns: id, guru_id, question_text, option_a, option_b, option_c, option_d, option_e, correct_answer, subject, difficulty_level, points, created_at, updated_at
4. THE ujian sheet SHALL contain columns: id, guru_id, title, description, start_datetime, end_datetime, duration_minutes, passing_score_percentage, soal_ids, random_order, anti_cheat_enabled, created_at, updated_at
5. THE hasil sheet SHALL contain columns: id, siswa_id, ujian_id, answers, score, percentage, pass_fail_status, violation_count, start_time, submit_time, created_at
6. THE log_aktivitas sheet SHALL contain columns: id, user_id, action_type, entity_type, entity_id, details, ip_address, timestamp

### Requirement 29: UI Consistency

**User Story:** As a User, I want the interface to be consistent across all pages, so that I can navigate easily.

#### Acceptance Criteria

1. THE System SHALL use Bootstrap 5 components consistently across all pages
2. THE System SHALL use Poppins font from Google Fonts for all text
3. THE System SHALL use Font Awesome 6 icons consistently for actions (edit, delete, view, etc.)
4. THE System SHALL use consistent color scheme: primary color for main actions, danger color for delete actions, success color for confirmations
5. THE System SHALL display a navigation bar on all authenticated pages with links appropriate to the User role
6. THE System SHALL display the User's name and role in the navigation bar
7. THE System SHALL use SweetAlert2 for all confirmation dialogs and notifications

### Requirement 30: Deployment Configuration

**User Story:** As a System Administrator, I want the system to be deployed correctly, so that users can access it via web URL.

#### Acceptance Criteria

1. THE System SHALL be deployed as a Google Apps Script Web App
2. THE System SHALL be configured to execute as the owner account
3. THE System SHALL be configured with "Anyone" access to allow public access
4. THE System SHALL be accessible via HTTPS URL in the format: https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec
5. WHEN the System code is updated, THE Admin SHALL create a new deployment version to publish changes
