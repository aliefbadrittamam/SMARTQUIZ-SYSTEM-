# Smart Quiz System - Setup Instructions

## Overview

Smart Quiz System is a Computer-Based Testing (CBT) web application built with Google Apps Script and Google Spreadsheet as the database. Features light theme UI, 4 user roles (Admin, Guru, Pengawas, Siswa), anti-cheat system, real-time monitoring, and comprehensive reporting.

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

1. In the Apps Script editor, create the following `.gs` files:

| File | Description |
|------|-------------|
| `Code.gs` | Main entry point, constants, routing, database initialization |
| `Auth.gs` | Authentication, sessions, login/logout |
| `Utils.gs` | Helper functions (ID generation, hashing, sheet operations) |
| `Admin.gs` | Admin dashboard, user management, charts, export/backup |
| `Guru.gs` | Soal CRUD, ujian management, hasil review, CSV import |
| `Pengawas.gs` | Real-time monitoring, exam termination, violation history |
| `Siswa.gs` | Exam engine, answers, results, exam card generation |

2. Create the following HTML files (use + > HTML to add):

| File | Apps Script Name | Description |
|------|-----------------|-------------|
| `login.html` | `login` | Login page |
| `admin.html` | `admin-html` | Admin dashboard |
| `guru.html` | `guruhtml` | Guru dashboard |
| `siswa.html` | `siswahtml` | Siswa dashboard |
| `ujian.html` | `ujianhtml` | Exam interface |
| `pengawas.html` | `pengawashtml` | Pengawas monitoring |

> **Important**: The HTML file names in Apps Script editor MUST match the `PAGE_FILE_MAP` in `Code.gs`. Pay attention to the exact names (e.g., `admin-html` NOT `admin`, `guruhtml` NOT `guru`).

3. Copy the content from each file in this project to the corresponding file in the Apps Script editor.

### Step 4: Configure Spreadsheet ID

1. Open `Code.gs` in the Apps Script editor
2. Find the line: `var SPREADSHEET_ID = '1_sIWO-...';`
3. Replace the ID with your actual Spreadsheet ID from Step 1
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

### Step 6: Create Admin Account

1. In the Apps Script editor, select the function `seedAdminUser` from the dropdown
2. Click "Run"
3. Default admin credentials:
   - **Username**: `admin`
   - **Password**: `admin123`
   - ⚠️ Change this immediately after first login!

### Step 7 (Optional): Seed Sample Data

1. Run `seedSampleData()` to create demo accounts:
   - 2 Guru (guru1/guru1234, guru2/guru1234)
   - 1 Pengawas (pengawas1/pengawas1234)
   - 3 Siswa (siswa1/siswa1234, siswa2/siswa1234, siswa3/siswa1234)

### Step 8: Deploy as Web App

1. Click "Deploy" > "New deployment"
2. Configuration:
   - Type: **Web app**
   - Description: "Smart Quiz System v1.0"
   - Execute as: **Me (your email)**
   - Who has access: **Anyone**
3. Click "Deploy"
4. Copy the Web App URL
5. Open the URL in your browser to test

## Database Schema

### Sheet: users
| Column | Description |
|--------|-------------|
| id | Auto-generated unique ID |
| username | Unique username (3-50 chars) |
| password_hash | SHA-256 hashed password |
| full_name | Display name (3-100 chars) |
| email | Valid email address |
| role | Admin / Guru / Pengawas / Siswa |
| created_at | ISO timestamp |
| updated_at | ISO timestamp |

### Sheet: soal
| Column | Description |
|--------|-------------|
| id | Auto-generated unique ID |
| guru_id | ID of creating guru |
| question_text | Question text (max 1000 chars) |
| option_a - option_e | Answer options (max 500 chars each) |
| correct_answer | A / B / C / D / E |
| subject | Subject/mata pelajaran |
| difficulty_level | Easy / Medium / Hard |
| points | Score points (1-100) |

### Sheet: ujian
| Column | Description |
|--------|-------------|
| id | Auto-generated unique ID |
| guru_id | ID of creating guru |
| title | Exam title |
| description | Optional description |
| start_datetime / end_datetime | Exam window |
| duration_minutes | Time limit (1-480 min) |
| passing_score_percentage | KKM (0-100%) |
| soal_ids | Comma-separated soal IDs |
| random_order | TRUE/FALSE |
| anti_cheat_enabled | TRUE/FALSE |

### Sheet: hasil
| Column | Description |
|--------|-------------|
| id | Auto-generated unique ID |
| siswa_id | Student's user ID |
| ujian_id | Exam ID |
| answers_json | JSON of student answers |
| score / percentage | Numeric score and percentage |
| pass_fail_status | Pass / Fail |
| violation_count | Number of anti-cheat warnings |
| start_time / submit_time | ISO timestamps |

### Sheet: log_aktivitas
| Column | Description |
|--------|-------------|
| id | Auto-generated unique ID |
| user_id | Acting user's ID |
| action_type | LOGIN/LOGOUT/CREATE/UPDATE/DELETE/VIOLATION |
| entity_type | USER/SOAL/UJIAN/HASIL |
| entity_id | Target entity ID |
| details | JSON details |
| timestamp | ISO timestamp |

## Feature Summary

### Admin Dashboard
- 📊 Dashboard with Chart.js charts (participation, pass/fail ratio, subject scores)
- 👥 Full user CRUD management with role filter
- 📋 Bank Soal overview (all guru)
- 📜 Audit trail with action filter
- 📥 Export Users & Results to Google Spreadsheet
- 📄 Export Statistics to printable PDF/HTML report
- 💾 Database backup with restore instructions

### Guru Dashboard
- ✏️ Bank Soal CRUD with difficulty levels
- 📝 Ujian configuration (schedule, KKM, anti-cheat, random order)
- ⏰ Date validation (start < end) and duration limits (1-480 min)
- 🔒 Prevent modification after exam start time
- 📂 CSV import with duplicate detection
- 📊 Hasil per ujian with statistics (avg, high, low, pass count)
- 👁️ Detailed answer review per student
- 📄 Print/PDF export of student answer details
- 📥 Export hasil to Excel

### Siswa Dashboard
- 📋 Available exam list with status (available/in_progress/completed/expired)
- 🪪 Printable exam card (Kartu Ujian)
- ✍️ Exam interface with auto-save, timer, fullscreen
- 📊 Results history with detailed answer review
- 🔍 Per-question feedback (correct/incorrect highlighting)

### Pengawas Dashboard
- 🖥️ Real-time monitoring with 10-second auto-refresh
- 🔴 Active exam cards with anti-cheat indicator
- ⚠️ Color-coded warning badges (green/yellow/red)
- 🔴 Row highlighting for high-warning students
- 📋 Violation history modal per student
- 🚫 Manual exam termination with reason
- 🔔 Real-time violation alerts

### Anti-Cheat System
- Fullscreen enforcement
- Tab switch detection
- 3-warning limit before auto-termination
- All violations logged to audit trail

## Troubleshooting

### Error: "Cannot find spreadsheet"
- Verify the SPREADSHEET_ID is correct in `Code.gs`
- Ensure the spreadsheet is accessible by your Google account
- Check that you've authorized the script to access Google Sheets

### Error: "Sheet already exists"
- This is normal if you run `initializeDatabase()` multiple times
- The function will skip creating existing sheets

### Login not working
- Make sure `seedAdminUser()` has been run
- Check the `users` sheet has data
- Verify password is at least 8 characters

### Pages show "Unauthorized"
- Verify the user role matches the page they're trying to access
- Admin can only access admin page, Guru can only access guru page, etc.

### Charts not loading
- Ensure Chart.js CDN is accessible (requires internet)
- Check browser console for errors

## Security Notes

- Never share your SPREADSHEET_ID publicly
- The spreadsheet contains sensitive data (password hashes, user information)
- Set appropriate sharing permissions on the spreadsheet (private or specific users only)
- Change the default admin password immediately after setup
- The Web App will be deployed with "Execute as: Owner" and "Access: Anyone" for public access
