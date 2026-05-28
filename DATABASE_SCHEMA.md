# Smart Quiz System - Database Schema Reference

## Overview

The Smart Quiz System uses Google Spreadsheet as a database with 5 sheets representing different tables. Each sheet has specific columns (fields) that store structured data.

## Sheet 1: users

**Purpose**: Store user accounts and credentials for all roles (Admin, Guru, Pengawas, Siswa)

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 unique identifier | Primary Key, Unique, Not Null |
| username | String | Login username | Unique, Not Null, 3-50 chars |
| password_hash | String | SHA-256 hashed password | Not Null |
| full_name | String | User's full name | Not Null, 3-100 chars |
| email | String | Email address | Unique, Valid email format |
| role | String | User role | Enum: Admin, Guru, Pengawas, Siswa |
| created_at | Timestamp | Account creation timestamp | Auto-generated, ISO 8601 |
| updated_at | Timestamp | Last update timestamp | Auto-updated, ISO 8601 |

**Indexes**: username, email, role

**Example Row**:
```
id: "550e8400-e29b-41d4-a716-446655440000"
username: "admin001"
password_hash: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8"
full_name: "System Administrator"
email: "admin@school.edu"
role: "Admin"
created_at: "2024-01-15T10:30:00Z"
updated_at: "2024-01-15T10:30:00Z"
```

---

## Sheet 2: soal

**Purpose**: Store question bank with multiple choice questions

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 unique identifier | Primary Key, Unique, Not Null |
| guru_id | String | Creator's user ID | Foreign Key → users.id, Not Null |
| question_text | String | Question content | Not Null, Max 1000 chars |
| option_a | String | Answer option A | Not Null, Max 500 chars |
| option_b | String | Answer option B | Not Null, Max 500 chars |
| option_c | String | Answer option C | Max 500 chars |
| option_d | String | Answer option D | Max 500 chars |
| option_e | String | Answer option E | Max 500 chars |
| correct_answer | String | Correct answer letter | Enum: A, B, C, D, E, Not Null |
| subject | String | Subject/topic | Not Null, Max 100 chars |
| difficulty_level | String | Difficulty level | Enum: Easy, Medium, Hard |
| points | Number | Points for correct answer | Positive integer, 1-100 |
| created_at | Timestamp | Creation timestamp | Auto-generated, ISO 8601 |
| updated_at | Timestamp | Last update timestamp | Auto-updated, ISO 8601 |

**Indexes**: guru_id, subject, difficulty_level

**Business Rules**:
- Minimum 2 options required (A and B)
- Exactly 1 correct answer
- Cannot delete if used in active ujian

**Example Row**:
```
id: "660e8400-e29b-41d4-a716-446655440001"
guru_id: "550e8400-e29b-41d4-a716-446655440000"
question_text: "What is the capital of Indonesia?"
option_a: "Jakarta"
option_b: "Bandung"
option_c: "Surabaya"
option_d: "Medan"
option_e: "Bali"
correct_answer: "A"
subject: "Geography"
difficulty_level: "Easy"
points: 10
created_at: "2024-01-15T11:00:00Z"
updated_at: "2024-01-15T11:00:00Z"
```

---

## Sheet 3: ujian

**Purpose**: Store exam configurations and schedules

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 unique identifier | Primary Key, Unique, Not Null |
| guru_id | String | Creator's user ID | Foreign Key → users.id, Not Null |
| title | String | Exam title | Not Null, Max 200 chars |
| description | String | Exam description | Max 1000 chars |
| start_datetime | Timestamp | Start date and time | Not Null, ISO 8601 format |
| end_datetime | Timestamp | End date and time | Not Null, > start_datetime |
| duration_minutes | Number | Duration in minutes | 1-480 minutes, Not Null |
| passing_score_percentage | Number | Passing threshold | 0-100, Not Null |
| soal_ids | String | Comma-separated soal IDs | Not Null, Valid soal IDs |
| random_order | Boolean | Randomize question order | true/false |
| anti_cheat_enabled | Boolean | Enable anti-cheat features | true/false |
| created_at | Timestamp | Creation timestamp | Auto-generated, ISO 8601 |
| updated_at | Timestamp | Last update timestamp | Auto-updated, ISO 8601 |

**Indexes**: guru_id, start_datetime, end_datetime

**Business Rules**:
- start_datetime < end_datetime
- duration_minutes: 1-480 (max 8 hours)
- Cannot modify after start_datetime
- soal_ids must reference existing soal records

**Example Row**:
```
id: "770e8400-e29b-41d4-a716-446655440002"
guru_id: "550e8400-e29b-41d4-a716-446655440000"
title: "Mid-Term Geography Exam"
description: "Covers chapters 1-5"
start_datetime: "2024-02-01T09:00:00Z"
end_datetime: "2024-02-01T11:00:00Z"
duration_minutes: 90
passing_score_percentage: 70
soal_ids: "660e8400-e29b-41d4-a716-446655440001,660e8400-e29b-41d4-a716-446655440002"
random_order: true
anti_cheat_enabled: true
created_at: "2024-01-15T12:00:00Z"
updated_at: "2024-01-15T12:00:00Z"
```

---

## Sheet 4: hasil

**Purpose**: Store exam results, answers, and scores

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 unique identifier | Primary Key, Unique, Not Null |
| siswa_id | String | Student's user ID | Foreign Key → users.id, Not Null |
| ujian_id | String | Exam ID | Foreign Key → ujian.id, Not Null |
| answers | String | JSON string of answers | Format: {"soalId": "answer"} |
| score | Number | Total points earned | Non-negative, Not Null |
| percentage | Number | Score percentage | 0-100, Not Null |
| pass_fail_status | String | Pass or fail | Enum: Pass, Fail, Not Null |
| violation_count | Number | Total violations | Non-negative integer |
| start_time | Timestamp | Exam start time | Not Null, ISO 8601 |
| submit_time | Timestamp | Exam submit time | Not Null, >= start_time |
| created_at | Timestamp | Creation timestamp | Auto-generated, ISO 8601 |

**Indexes**: siswa_id, ujian_id, pass_fail_status

**Composite Unique**: (siswa_id, ujian_id) - One result per student per exam

**Business Rules**:
- start_time <= submit_time
- score <= total possible points
- percentage = (score / total_possible) × 100
- pass_fail_status = "Pass" if percentage >= passing_score_percentage

**Example Row**:
```
id: "880e8400-e29b-41d4-a716-446655440003"
siswa_id: "550e8400-e29b-41d4-a716-446655440010"
ujian_id: "770e8400-e29b-41d4-a716-446655440002"
answers: "{\"660e8400-e29b-41d4-a716-446655440001\":\"A\",\"660e8400-e29b-41d4-a716-446655440002\":\"B\"}"
score: 85
percentage: 85.0
pass_fail_status: "Pass"
violation_count: 1
start_time: "2024-02-01T09:05:00Z"
submit_time: "2024-02-01T10:20:00Z"
created_at: "2024-02-01T10:20:00Z"
```

---

## Sheet 5: log_aktivitas

**Purpose**: Store audit trail of all user activities and violations

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 unique identifier | Primary Key, Unique, Not Null |
| user_id | String | User who performed action | Foreign Key → users.id, Not Null |
| action_type | String | Type of action | Enum: LOGIN, LOGOUT, CREATE, UPDATE, DELETE, VIOLATION |
| entity_type | String | Type of entity affected | Enum: USER, SOAL, UJIAN, HASIL |
| entity_id | String | ID of affected entity | Can be null for LOGIN/LOGOUT |
| details | String | Additional details (JSON) | Max 2000 chars |
| ip_address | String | Client IP address | IPv4 or IPv6 format |
| timestamp | Timestamp | When action occurred | Auto-generated, Not Null, ISO 8601 |

**Indexes**: user_id, action_type, entity_type, timestamp

**Retention**: Minimum 365 days

**Example Row**:
```
id: "990e8400-e29b-41d4-a716-446655440004"
user_id: "550e8400-e29b-41d4-a716-446655440010"
action_type: "VIOLATION"
entity_type: "HASIL"
entity_id: "880e8400-e29b-41d4-a716-446655440003"
details: "{\"violation_type\":\"TAB_SWITCH\",\"warning_count\":1}"
ip_address: "192.168.1.100"
timestamp: "2024-02-01T09:15:00Z"
```

---

## Entity Relationships

```
users (1) ----< (many) soal
  - One Guru can create many Soal

users (1) ----< (many) ujian
  - One Guru can create many Ujian

users (1) ----< (many) hasil
  - One Siswa can have many Hasil (one per Ujian)

ujian (1) ----< (many) hasil
  - One Ujian can have many Hasil (one per Siswa)

soal (many) >----< (many) ujian
  - Many Soal can be in many Ujian (via soal_ids)

users (1) ----< (many) log_aktivitas
  - One User can have many log entries
```

---

## Data Types Reference

### String
- Text data
- Stored as plain text in spreadsheet cells
- Max length varies by column (see constraints)

### Number
- Numeric data (integer or decimal)
- Stored as number in spreadsheet cells
- Used for scores, percentages, durations, points

### Timestamp
- Date and time data
- Stored in ISO 8601 format: "YYYY-MM-DDTHH:mm:ssZ"
- Example: "2024-01-15T10:30:00Z"
- Timezone: UTC (Z suffix)

### Boolean
- True/false data
- Stored as "true" or "false" strings in spreadsheet
- Used for flags (random_order, anti_cheat_enabled)

### JSON String
- Complex data stored as JSON-formatted string
- Used for answers (key-value pairs) and details (objects)
- Must be valid JSON format
- Example: `{"key1":"value1","key2":"value2"}`

---

## UUID v4 Format

All ID fields use UUID v4 (Universally Unique Identifier) format:
- Format: `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`
- Example: `550e8400-e29b-41d4-a716-446655440000`
- Generated using `Utilities.getUuid()` in Google Apps Script
- Guarantees uniqueness across all records

---

## Validation Rules Summary

### Username
- Length: 3-50 characters
- Pattern: Alphanumeric + underscore
- Must be unique

### Password
- Minimum length: 8 characters
- Stored as SHA-256 hash (64 characters)
- Never stored in plain text

### Email
- Must match RFC 5322 email format
- Pattern: `local@domain.tld`
- Must be unique

### Question Text
- Maximum: 1000 characters
- Cannot be empty

### Answer Options
- Maximum: 500 characters per option
- Minimum 2 options required (A and B)

### Duration
- Minimum: 1 minute
- Maximum: 480 minutes (8 hours)

### Passing Score
- Minimum: 0%
- Maximum: 100%

### Points
- Minimum: 1 point
- Maximum: 100 points

---

## Query Patterns

### Find user by username
```javascript
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('users');
const data = sheet.getDataRange().getValues();
const user = data.find(row => row[1] === username); // column index 1 = username
```

### Find available ujian for siswa
```javascript
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('ujian');
const data = sheet.getDataRange().getValues();
const now = new Date();
const available = data.filter(row => {
  const start = new Date(row[4]); // column index 4 = start_datetime
  const end = new Date(row[5]);   // column index 5 = end_datetime
  return now >= start && now <= end;
});
```

### Find hasil by ujian_id
```javascript
const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('hasil');
const data = sheet.getDataRange().getValues();
const results = data.filter(row => row[2] === ujianId); // column index 2 = ujian_id
```

---

## Notes

- All timestamps use ISO 8601 format in UTC timezone
- Foreign key relationships are enforced at application level (not database level)
- Indexes are logical (for query optimization) - not enforced by spreadsheet
- Column order matches the header arrays in Code.gs
- First row (row 1) contains headers
- Data starts from row 2
- Empty cells should be represented as empty strings, not null
