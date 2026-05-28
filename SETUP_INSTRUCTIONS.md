# Smart Quiz System - Setup Instructions

## Overview

Smart Quiz System is a Computer-Based Testing (CBT) web application built with Google Apps Script and Google Spreadsheet as the database.

## Prerequisites

- Google Account
- Access to Google Drive
- Access to Google Apps Script

## Setup Steps

### Step 1: Create Google Spreadsheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Rename it to "Smart Quiz System Database"
4. Copy the Spreadsheet ID from the URL
   - URL format: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`
   - Example: If URL is `https://docs.google.com/spreadsheets/d/1abc123xyz/edit`, the ID is `1abc123xyz`

### Step 2: Create Google Apps Script Project

1. Go to [Google Apps Script](https://script.google.com)
2. Click "New Project"
3. Rename the project to "Smart Quiz System"
4. Delete the default `Code.gs` content

### Step 3: Upload Project Files

1. In the Apps Script editor, create the following files:
   - `Code.gs` (main entry point)
   - `Auth.gs` (authentication module - to be created in next tasks)
   - `Utils.gs` (utility functions - to be created in next tasks)
   - `Admin.gs` (admin module - to be created in next tasks)
   - `Guru.gs` (guru module - to be created in next tasks)
   - `Pengawas.gs` (pengawas module - to be created in next tasks)
   - `Siswa.gs` (siswa module - to be created in next tasks)

2. Copy the content from `Code.gs` in this project to the Apps Script editor

### Step 4: Configure Spreadsheet ID

1. Open `Code.gs` in the Apps Script editor
2. Find the line: `const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';`
3. Replace `YOUR_SPREADSHEET_ID_HERE` with your actual Spreadsheet ID from Step 1
4. Save the file (Ctrl+S or Cmd+S)

### Step 5: Initialize Database Schema

1. In the Apps Script editor, select the function `initializeDatabase` from the dropdown
2. Click the "Run" button (▶️)
3. If prompted, authorize the script to access your Google Sheets
4. Check the execution log (View > Logs) to confirm success
5. Open your Google Spreadsheet to verify that 5 sheets were created:
   - `users` - User accounts and credentials
   - `soal` - Question bank
   - `ujian` - Exam configurations
   - `hasil` - Exam results and answers
   - `log_aktivitas` - Audit trail

### Step 6: Verify Database Structure

Open your Google Spreadsheet and verify each sheet has the correct column headers:

#### users sheet
- id, username, password_hash, full_name, email, role, created_at, updated_at

#### soal sheet
- id, guru_id, question_text, option_a, option_b, option_c, option_d, option_e, correct_answer, subject, difficulty_level, points, created_at, updated_at

#### ujian sheet
- id, guru_id, title, description, start_datetime, end_datetime, duration_minutes, passing_score_percentage, soal_ids, random_order, anti_cheat_enabled, created_at, updated_at

#### hasil sheet
- id, siswa_id, ujian_id, answers, score, percentage, pass_fail_status, violation_count, start_time, submit_time, created_at

#### log_aktivitas sheet
- id, user_id, action_type, entity_type, entity_id, details, ip_address, timestamp

## Next Steps

After completing the setup:

1. Implement remaining backend modules (Auth.gs, Utils.gs, etc.)
2. Create HTML frontend pages (login.html, admin.html, etc.)
3. Deploy as Web App
4. Create initial admin user
5. Test the system

## Database Schema

### Sheet: users
Stores user accounts for Admin, Guru, Pengawas, and Siswa roles.

### Sheet: soal
Stores question bank with multiple choice questions (A-E options).

### Sheet: ujian
Stores exam configurations including schedule, duration, and anti-cheat settings.

### Sheet: hasil
Stores exam results including answers, scores, and violation counts.

### Sheet: log_aktivitas
Stores audit trail of all user activities and violations.

## Global Constants

The `Code.gs` file defines several global constants:

- **SPREADSHEET_ID**: Your Google Spreadsheet ID (must be configured)
- **SHEET_NAMES**: Names of the 5 database sheets
- **ROLES**: User roles (Admin, Guru, Pengawas, Siswa)
- **SESSION_CONFIG**: Session expiration (8 hours)
- **VALIDATION**: Input validation rules
- **DIFFICULTY_LEVELS**: Question difficulty (Easy, Medium, Hard)
- **ACTION_TYPES**: Audit log action types
- **ENTITY_TYPES**: Audit log entity types
- **VIOLATION_TYPES**: Anti-cheat violation types
- **PASS_FAIL_STATUS**: Pass/Fail status values

## Troubleshooting

### Error: "Cannot find spreadsheet"
- Verify the SPREADSHEET_ID is correct
- Ensure the spreadsheet is accessible by your Google account
- Check that you've authorized the script to access Google Sheets

### Error: "Sheet already exists"
- This is normal if you run `initializeDatabase()` multiple times
- The function will skip creating existing sheets
- Headers will only be set if the sheet is empty

### Headers not appearing
- Manually delete the sheet and run `initializeDatabase()` again
- Check the execution log for errors

## Security Notes

- Never share your SPREADSHEET_ID publicly
- The spreadsheet contains sensitive data (password hashes, user information)
- Set appropriate sharing permissions on the spreadsheet (private or specific users only)
- The Web App will be deployed with "Execute as: Owner" and "Access: Anyone" for public access

## Support

For issues or questions, refer to:
- Requirements Document: `requirements.md`
- Design Document: `design.md`
- Implementation Tasks: `tasks.md`
