# Design Document: Smart Quiz System

## Overview

Smart Quiz System adalah aplikasi Computer-Based Testing (CBT) berbasis web yang dibangun menggunakan Google Apps Script sebagai backend serverless dan Google Spreadsheet sebagai database. Sistem ini dirancang untuk mendukung evaluasi pembelajaran digital di institusi pendidikan dengan fitur anti-kecurangan yang komprehensif.

### System Purpose

Sistem ini menyediakan platform ujian online yang aman dan terpercaya dengan kemampuan:
- Manajemen bank soal dan konfigurasi ujian
- Engine ujian dengan fitur anti-kecurangan real-time
- Monitoring dan pengawasan ujian secara live
- Penilaian otomatis dan pelaporan hasil
- Audit trail lengkap untuk semua aktivitas

### Key Design Principles

1. **Serverless Architecture**: Memanfaatkan Google Apps Script untuk menghilangkan kebutuhan server management
2. **Security First**: Implementasi multi-layer security dari authentication hingga anti-cheat mechanisms
3. **Real-time Monitoring**: Deteksi dan logging violation secara real-time
4. **User Experience**: Interface responsif dan intuitif menggunakan Bootstrap 5
5. **Data Integrity**: Validasi input komprehensif dan audit trail lengkap
6. **Scalability**: Desain yang mendukung concurrent users dan large datasets

### Technology Stack

**Backend:**
- Google Apps Script (JavaScript runtime)
- Server-side execution model

**Database:**
- Google Spreadsheet (5 sheets: users, soal, ujian, hasil, log_aktivitas)
- Row-based data storage dengan column headers

**Frontend:**
- HTML5 untuk struktur
- Bootstrap 5 untuk UI components dan responsive layout
- Vanilla JavaScript untuk client-side logic
- Chart.js untuk visualisasi data
- SweetAlert2 untuk notifications
- Font Awesome 6 untuk icons
- Google Fonts (Poppins) untuk typography

**Communication:**
- google.script.run API untuk client-server communication
- Asynchronous callback pattern

## Architecture

### High-Level Architecture


```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        HTML[HTML Pages]
        JS[JavaScript Client]
        UI[Bootstrap 5 UI]
    end
    
    subgraph "Communication Layer"
        GSR[google.script.run API]
    end
    
    subgraph "Server Layer - Google Apps Script"
        Router[Code.gs - Router]
        Auth[Auth.gs - Authentication]
        Admin[Admin.gs - Admin Module]
        Guru[Guru.gs - Guru Module]
        Pengawas[Pengawas.gs - Pengawas Module]
        Siswa[Siswa.gs - Siswa Module]
        Utils[Utils.gs - Utilities]
    end
    
    subgraph "Data Layer"
        DB[(Google Spreadsheet)]
        Users[users sheet]
        Soal[soal sheet]
        Ujian[ujian sheet]
        Hasil[hasil sheet]
        Log[log_aktivitas sheet]
    end
    
    Browser --> HTML
    HTML --> JS
    JS --> UI
    JS --> GSR
    GSR --> Router
    Router --> Auth
    Router --> Admin
    Router --> Guru
    Router --> Pengawas
    Router --> Siswa
    Admin --> Utils
    Guru --> Utils
    Pengawas --> Utils
    Siswa --> Utils
    Auth --> DB
    Admin --> DB
    Guru --> DB
    Pengawas --> DB
    Siswa --> DB
    DB --> Users
    DB --> Soal
    DB --> Ujian
    DB --> Hasil
    DB --> Log
```


### Architecture Layers

#### 1. Client Layer
- **Web Browser**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **HTML Pages**: 6 halaman utama (login, admin, guru, pengawas, siswa, ujian)
- **JavaScript Client**: Client-side logic untuk interaksi dan validasi
- **Bootstrap 5 UI**: Responsive components dan styling

#### 2. Communication Layer
- **google.script.run API**: Bridge antara client dan server
- Asynchronous communication dengan callback handlers
- Automatic serialization/deserialization untuk data transfer

#### 3. Server Layer (Google Apps Script)
- **Code.gs (Router)**: Entry point, routing requests, konstanta global
- **Auth.gs**: Authentication, session management, password hashing
- **Admin.gs**: User management, system statistics, export functions
- **Guru.gs**: Soal CRUD, ujian creation, hasil viewing
- **Pengawas.gs**: Real-time monitoring, violation tracking
- **Siswa.gs**: Dashboard siswa, ujian engine, answer submission
- **Utils.gs**: Shared utilities (validation, formatting, logging)

#### 4. Data Layer
- **Google Spreadsheet**: Single spreadsheet dengan multiple sheets
- **users sheet**: User accounts dan credentials
- **soal sheet**: Question bank
- **ujian sheet**: Exam configurations
- **hasil sheet**: Exam results dan answers
- **log_aktivitas sheet**: Audit trail

### Deployment Architecture

```mermaid
graph LR
    User[End Users] --> HTTPS[HTTPS Request]
    HTTPS --> GAS[Google Apps Script<br/>Web App]
    GAS --> SS[Google Spreadsheet<br/>Database]
    GAS --> HTML[HTML Service<br/>Template Engine]
    HTML --> Response[HTML Response]
    Response --> User
```

**Deployment Configuration:**
- Execute as: Owner account
- Access: Anyone (public URL)
- URL format: `https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec`
- Version control: Deployment versions untuk rollback capability


## Components and Interfaces

### 1. Authentication Module (Auth.gs)

**Purpose**: Mengelola autentikasi user, session management, dan security

**Key Functions:**

```javascript
// Login user dengan credentials
function login(username, password)
// Returns: { success: boolean, role: string, message: string, sessionId: string }

// Validate session
function validateSession(sessionId)
// Returns: { valid: boolean, userId: string, role: string }

// Logout user
function logout(sessionId)
// Returns: { success: boolean }

// Hash password menggunakan SHA-256
function hashPassword(password)
// Returns: string (hashed password)

// Create new session
function createSession(userId, role)
// Returns: { sessionId: string, expiresAt: timestamp }
```

**Session Management:**
- Session ID: UUID v4 format
- Storage: PropertiesService.getUserProperties()
- Expiration: 8 hours dari last activity
- Validation: Setiap request harus include sessionId

**Security Measures:**
- Password hashing dengan SHA-256
- Session timeout enforcement
- Prevent concurrent sessions
- XSS protection pada input

### 2. Admin Module (Admin.gs)

**Purpose**: Manajemen user, system statistics, dan export functions

**Key Functions:**

```javascript
// User Management
function createUser(username, password, fullName, email, role)
function updateUser(userId, userData)
function deleteUser(userId)
function getAllUsers(filterRole)
function validateUsername(username)
function validateEmail(email)

// Statistics
function getSystemStatistics(dateRange)
// Returns: { totalUsers, totalSoal, totalUjian, totalHasil, charts }

function getParticipationChart(dateRange)
function getScoresBySubjectChart()
function getPassFailChart()

// Export Functions
function exportResultsToPDF(ujianId)
function exportResultsToExcel(ujianId)
function exportUsersToExcel()
function createBackup()
```

**Interface dengan Database:**
- Read/Write ke users sheet
- Read dari semua sheets untuk statistics
- Aggregate queries untuk charts


### 3. Guru Module (Guru.gs)

**Purpose**: Manajemen soal, pembuatan ujian, dan viewing hasil

**Key Functions:**

```javascript
// Soal Management
function createSoal(soalData)
// soalData: { questionText, optionA, optionB, optionC, optionD, optionE, 
//             correctAnswer, subject, difficultyLevel, points }

function updateSoal(soalId, soalData)
function deleteSoal(soalId)
function getSoalByGuru(guruId, filters)
function importSoalFromFile(fileData, guruId)
// Returns: { success, importedCount, errors }

// Ujian Management
function createUjian(ujianData)
// ujianData: { title, description, startDatetime, endDatetime, 
//              durationMinutes, passingScorePercentage, soalIds, 
//              randomOrder, antiCheatEnabled }

function updateUjian(ujianId, ujianData)
function getUjianByGuru(guruId)
function validateUjianDates(startDatetime, endDatetime)
function validateDuration(durationMinutes)

// Results Viewing
function getHasilByUjian(ujianId)
function getDetailedAnswers(hasilId)
function getUjianStatistics(ujianId)
// Returns: { avgScore, highestScore, lowestScore, passRate, totalParticipants }
```

**Business Logic:**
- Soal validation: minimum 2 options, exactly 1 correct answer
- Ujian validation: start < end, duration 1-480 minutes
- Prevent modification setelah ujian dimulai
- Import validation: required fields, duplicate detection

### 4. Pengawas Module (Pengawas.gs)

**Purpose**: Real-time monitoring dan violation detection

**Key Functions:**

```javascript
// Real-time Monitoring
function getActiveExams()
// Returns: Array of active ujian dengan participant counts

function getActiveParticipants(ujianId)
// Returns: Array of { siswaId, siswaName, ujianTitle, startTime, 
//                      elapsedTime, warningCount, status }

function getViolationHistory(siswaId, ujianId)
// Returns: Array of { violationType, timestamp, details }

function manuallyTerminateExam(siswaId, ujianId, reason)
// Force submit ujian untuk siswa tertentu

// Auto-refresh mechanism
function getMonitoringData()
// Called every 10 seconds dari client
// Returns: { activeParticipants, recentViolations }
```

**Monitoring Features:**
- Auto-refresh setiap 10 detik
- Real-time violation highlighting
- Detailed violation history
- Manual termination capability


### 5. Siswa Module (Siswa.gs)

**Purpose**: Dashboard siswa, ujian engine, dan hasil viewing

**Key Functions:**

```javascript
// Dashboard
function getAvailableUjian(siswaId)
// Returns: Array of ujian dalam time window dengan status

function getCompletedUjian(siswaId)
// Returns: Array of completed ujian dengan scores

function resumeUjian(siswaId, ujianId)
// Returns: { canResume, savedAnswers, elapsedTime }

// Ujian Engine
function startUjian(siswaId, ujianId)
// Returns: { ujianData, soalList, startTime, duration }

function saveAnswer(siswaId, ujianId, soalId, answer)
// Real-time answer saving
// Returns: { success, message }

function submitUjian(siswaId, ujianId, answers)
// Returns: { success, score, percentage, passFailStatus }

function autoSubmitUjian(siswaId, ujianId)
// Called when time expires atau 3 warnings

// Violation Tracking
function logViolation(siswaId, ujianId, violationType, details)
function incrementWarning(siswaId, ujianId)
// Returns: { warningCount, shouldAutoSubmit }

// Results
function getHasilBySiswa(siswaId)
function getDetailedHasil(hasilId)
function generateExamCard(siswaId, ujianId)
// Returns: HTML for printable exam card dengan QR code
```

**Quiz Engine Logic:**
- Fullscreen enforcement
- Tab switching detection
- Copy-paste blocking
- Right-click blocking
- Keyboard shortcut blocking
- Warning system (3 strikes)
- Auto-submit mechanism
- Real-time answer saving

### 6. Utils Module (Utils.gs)

**Purpose**: Shared utility functions

**Key Functions:**

```javascript
// Validation
function validateRequired(value, fieldName)
function validateEmail(email)
function validateNumeric(value, min, max)
function validateDate(dateString)
function sanitizeInput(input)
// XSS prevention

// Database Operations
function getSheetByName(sheetName)
function getNextId(sheetName)
function findRowById(sheet, id)
function updateRow(sheet, rowIndex, data)
function deleteRow(sheet, rowIndex)

// Formatting
function formatDate(timestamp)
function formatDuration(minutes)
function formatPercentage(value)

// Logging
function logActivity(userId, actionType, entityType, entityId, details)
function getClientIpAddress()

// Scoring
function calculateScore(answers, correctAnswers, points)
// Returns: { totalScore, percentage, passFailStatus }

// Export Utilities
function generatePDF(data, template)
function generateExcel(data, headers)
```


## Data Models

### Database Schema

Google Spreadsheet dengan 5 sheets sebagai relational database:

#### 1. users Sheet

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 | Primary Key, Unique |
| username | String | Login username | Unique, Not Null, 3-50 chars |
| password_hash | String | SHA-256 hashed password | Not Null |
| full_name | String | User's full name | Not Null, 3-100 chars |
| email | String | Email address | Unique, Valid email format |
| role | String | User role | Enum: Admin, Guru, Pengawas, Siswa |
| created_at | Timestamp | Creation timestamp | Auto-generated |
| updated_at | Timestamp | Last update timestamp | Auto-updated |

**Indexes**: username, email, role

#### 2. soal Sheet

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 | Primary Key, Unique |
| guru_id | String | Creator's user ID | Foreign Key → users.id |
| question_text | String | Question content | Not Null, Max 1000 chars |
| option_a | String | Answer option A | Not Null, Max 500 chars |
| option_b | String | Answer option B | Not Null, Max 500 chars |
| option_c | String | Answer option C | Max 500 chars |
| option_d | String | Answer option D | Max 500 chars |
| option_e | String | Answer option E | Max 500 chars |
| correct_answer | String | Correct answer | Enum: A, B, C, D, E |
| subject | String | Subject/topic | Not Null, Max 100 chars |
| difficulty_level | String | Difficulty | Enum: Easy, Medium, Hard |
| points | Number | Points for correct answer | Positive integer, 1-100 |
| created_at | Timestamp | Creation timestamp | Auto-generated |
| updated_at | Timestamp | Last update timestamp | Auto-updated |

**Indexes**: guru_id, subject, difficulty_level


#### 3. ujian Sheet

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 | Primary Key, Unique |
| guru_id | String | Creator's user ID | Foreign Key → users.id |
| title | String | Exam title | Not Null, Max 200 chars |
| description | String | Exam description | Max 1000 chars |
| start_datetime | Timestamp | Start date and time | Not Null, ISO 8601 format |
| end_datetime | Timestamp | End date and time | Not Null, > start_datetime |
| duration_minutes | Number | Duration in minutes | 1-480 minutes |
| passing_score_percentage | Number | Passing threshold | 0-100 |
| soal_ids | String | Comma-separated soal IDs | Not Null, Valid soal IDs |
| random_order | Boolean | Randomize question order | true/false |
| anti_cheat_enabled | Boolean | Enable anti-cheat features | true/false |
| created_at | Timestamp | Creation timestamp | Auto-generated |
| updated_at | Timestamp | Last update timestamp | Auto-updated |

**Indexes**: guru_id, start_datetime, end_datetime

**Business Rules**:
- start_datetime < end_datetime
- duration_minutes: 1-480
- Cannot modify after start_datetime
- soal_ids must reference existing soal records

#### 4. hasil Sheet

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 | Primary Key, Unique |
| siswa_id | String | Student's user ID | Foreign Key → users.id |
| ujian_id | String | Exam ID | Foreign Key → ujian.id |
| answers | String | JSON string of answers | Format: {"soalId": "answer"} |
| score | Number | Total points earned | Non-negative |
| percentage | Number | Score percentage | 0-100 |
| pass_fail_status | String | Pass or fail | Enum: Pass, Fail |
| violation_count | Number | Total violations | Non-negative integer |
| start_time | Timestamp | Exam start time | Not Null |
| submit_time | Timestamp | Exam submit time | Not Null, >= start_time |
| created_at | Timestamp | Creation timestamp | Auto-generated |

**Indexes**: siswa_id, ujian_id, pass_fail_status

**Composite Unique**: (siswa_id, ujian_id) - One result per student per exam


#### 5. log_aktivitas Sheet

| Column | Type | Description | Constraints |
|--------|------|-------------|-------------|
| id | String | UUID v4 | Primary Key, Unique |
| user_id | String | User who performed action | Foreign Key → users.id |
| action_type | String | Type of action | Enum: LOGIN, LOGOUT, CREATE, UPDATE, DELETE, VIOLATION |
| entity_type | String | Type of entity affected | Enum: USER, SOAL, UJIAN, HASIL |
| entity_id | String | ID of affected entity | Can be null for LOGIN/LOGOUT |
| details | String | Additional details (JSON) | Max 2000 chars |
| ip_address | String | Client IP address | IPv4 or IPv6 format |
| timestamp | Timestamp | When action occurred | Auto-generated, Not Null |

**Indexes**: user_id, action_type, entity_type, timestamp

**Retention**: Minimum 365 days

### Entity Relationships

```mermaid
erDiagram
    users ||--o{ soal : creates
    users ||--o{ ujian : creates
    users ||--o{ hasil : takes
    users ||--o{ log_aktivitas : performs
    ujian ||--o{ hasil : has
    soal }o--o{ ujian : includes
    
    users {
        string id PK
        string username UK
        string password_hash
        string full_name
        string email UK
        string role
        timestamp created_at
        timestamp updated_at
    }
    
    soal {
        string id PK
        string guru_id FK
        string question_text
        string option_a
        string option_b
        string option_c
        string option_d
        string option_e
        string correct_answer
        string subject
        string difficulty_level
        number points
        timestamp created_at
        timestamp updated_at
    }
    
    ujian {
        string id PK
        string guru_id FK
        string title
        string description
        timestamp start_datetime
        timestamp end_datetime
        number duration_minutes
        number passing_score_percentage
        string soal_ids
        boolean random_order
        boolean anti_cheat_enabled
        timestamp created_at
        timestamp updated_at
    }
    
    hasil {
        string id PK
        string siswa_id FK
        string ujian_id FK
        string answers
        number score
        number percentage
        string pass_fail_status
        number violation_count
        timestamp start_time
        timestamp submit_time
        timestamp created_at
    }
    
    log_aktivitas {
        string id PK
        string user_id FK
        string action_type
        string entity_type
        string entity_id
        string details
        string ip_address
        timestamp timestamp
    }
```


### Data Access Patterns

#### Read Patterns

1. **User Authentication**
   - Query: Find user by username
   - Frequency: High (every login)
   - Index: username

2. **Available Ujian for Siswa**
   - Query: Find ujian where current_time BETWEEN start_datetime AND end_datetime
   - Frequency: High (dashboard loads)
   - Index: start_datetime, end_datetime

3. **Soal by Guru**
   - Query: Find soal where guru_id = {id}
   - Frequency: Medium
   - Index: guru_id

4. **Hasil by Ujian**
   - Query: Find hasil where ujian_id = {id}
   - Frequency: Medium (result viewing)
   - Index: ujian_id

5. **Active Participants**
   - Query: Find hasil where ujian_id = {id} AND submit_time IS NULL
   - Frequency: High (monitoring, every 10 seconds)
   - Index: ujian_id, submit_time

6. **Audit Trail**
   - Query: Find log_aktivitas where user_id = {id} AND timestamp BETWEEN {start} AND {end}
   - Frequency: Low (admin review)
   - Index: user_id, timestamp

#### Write Patterns

1. **Answer Saving**
   - Operation: Update hasil.answers (JSON merge)
   - Frequency: Very High (real-time during exam)
   - Optimization: Batch updates every 5 seconds

2. **Violation Logging**
   - Operation: Insert log_aktivitas + Update hasil.violation_count
   - Frequency: Medium (when violations occur)
   - Optimization: Async logging

3. **User Activity Logging**
   - Operation: Insert log_aktivitas
   - Frequency: High (every significant action)
   - Optimization: Async logging, batch inserts

### Data Validation Rules

**At Application Layer:**

1. **User Data**
   - Username: 3-50 chars, alphanumeric + underscore
   - Password: Minimum 8 chars, hashed before storage
   - Email: Valid RFC 5322 format
   - Role: Must be one of: Admin, Guru, Pengawas, Siswa

2. **Soal Data**
   - Question text: Not empty, max 1000 chars
   - Options: Minimum 2 options (A and B required)
   - Correct answer: Must match one of provided options
   - Points: 1-100 integer
   - Difficulty: Easy, Medium, or Hard

3. **Ujian Data**
   - Title: Not empty, max 200 chars
   - Dates: start_datetime < end_datetime
   - Duration: 1-480 minutes
   - Passing score: 0-100 percentage
   - Soal IDs: All must exist in soal sheet

4. **Hasil Data**
   - Answers: Valid JSON format
   - Score: Non-negative, <= total possible points
   - Percentage: 0-100
   - Times: start_time <= submit_time


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Applicability of Property-Based Testing

Smart Quiz System is primarily a web application with extensive UI interactions, database operations, and infrastructure components. **Most requirements are NOT suitable for comprehensive property-based testing** because they involve:

- UI rendering and user interactions (login pages, dashboards, forms)
- CRUD operations with side effects (database writes, session management)
- Infrastructure configuration (Google Apps Script deployment, spreadsheet setup)
- Real-time monitoring and external system behavior
- Integration with Google services

However, the system contains several **pure utility functions** that are excellent candidates for property-based testing:

- **Validation functions**: Email format, numeric ranges, date comparisons
- **Calculation functions**: Score computation, percentage calculations
- **Transformation functions**: Password hashing, input sanitization
- **Comparison functions**: Pass/fail determination, date ordering

These pure functions have clear input/output behavior and universal properties that should hold across all valid inputs, making them ideal for property-based testing with 100+ randomized test iterations.

### Property 1: Password Hashing Consistency

*For any* password string, hashing the same password multiple times SHALL produce identical hash values, and the hash SHALL be different from the original password.

**Validates: Requirements 1.3**

**Rationale**: Password hashing must be deterministic (same input → same output) to enable login verification, while ensuring the hash is cryptographically different from the plaintext to protect user credentials.

**Test Strategy**: Generate random password strings of varying lengths and character sets, hash each password twice, verify hashes match and differ from input.

### Property 2: Password Hash Length Invariant

*For any* valid password string, the resulting SHA-256 hash SHALL always be exactly 64 characters in length.

**Validates: Requirements 1.3**

**Rationale**: SHA-256 produces a fixed-length output regardless of input size, which is a fundamental invariant that must hold for all passwords.

**Test Strategy**: Generate passwords of varying lengths (8-100 characters), hash each, verify all hashes are exactly 64 characters.

### Property 3: Score Calculation Accuracy

*For any* set of student answers, correct answers, and point values, the total score SHALL equal the sum of points for all correctly answered questions.

**Validates: Requirements 12.1, 12.2**

**Rationale**: Score calculation is a pure arithmetic function that must accurately sum points for correct answers across all question types and point values.

**Test Strategy**: Generate random exam configurations with varying numbers of questions, point values, and answer patterns; verify total score equals sum of points where student answer matches correct answer.

### Property 4: Percentage Calculation Bounds

*For any* total score and total possible points (where total possible > 0), the calculated percentage SHALL be a value between 0 and 100 inclusive, computed as (total score / total possible points) × 100.

**Validates: Requirements 12.3**

**Rationale**: Percentage scores must always fall within the valid range [0, 100] and accurately represent the ratio of earned to possible points.

**Test Strategy**: Generate random score combinations including edge cases (0 points, perfect score, partial scores); verify percentage is always in [0, 100] and mathematically correct.

### Property 5: Pass/Fail Determination Consistency

*For any* percentage score and passing threshold, the pass/fail status SHALL be "Pass" if and only if the percentage is greater than or equal to the threshold, otherwise "Fail".

**Validates: Requirements 12.4**

**Rationale**: Pass/fail determination is a pure comparison that must be consistent and deterministic across all score and threshold combinations.

**Test Strategy**: Generate random percentage scores (0-100) and thresholds (0-100); verify pass/fail status matches the comparison logic for all combinations including boundary cases.

### Property 6: Input Sanitization Idempotence

*For any* input string, sanitizing the string multiple times SHALL produce the same result as sanitizing it once (sanitize(sanitize(x)) = sanitize(x)).

**Validates: Requirements 21.2**

**Rationale**: Sanitization is an idempotent operation—applying it multiple times should not change the result after the first application, ensuring consistent XSS protection.

**Test Strategy**: Generate random strings including HTML tags, scripts, and special characters; sanitize once and twice; verify results are identical.

### Property 7: Sanitization Preserves Safe Content

*For any* input string containing only alphanumeric characters, spaces, and basic punctuation (.,!?-), sanitization SHALL preserve the original string unchanged.

**Validates: Requirements 21.2**

**Rationale**: Sanitization should only remove dangerous content (scripts, HTML tags) while preserving legitimate user input to maintain usability.

**Test Strategy**: Generate random strings with only safe characters; sanitize; verify output equals input.

### Property 8: Email Validation Correctness

*For any* string, email validation SHALL return true if and only if the string matches the standard email format pattern (local@domain.tld).

**Validates: Requirements 21.4**

**Rationale**: Email validation must correctly identify valid email addresses while rejecting invalid formats to ensure data quality and enable communication.

**Test Strategy**: Generate random strings including valid emails (various formats), invalid emails (missing @, missing domain, etc.), and non-email strings; verify validation results match expected patterns.

### Property 9: Numeric Range Validation Accuracy

*For any* numeric input and range bounds [min, max], validation SHALL return true if and only if the input is a valid number and min ≤ input ≤ max.

**Validates: Requirements 21.3**

**Rationale**: Range validation must correctly identify numbers within bounds while rejecting out-of-range values and non-numeric inputs.

**Test Strategy**: Generate random inputs including valid numbers in range, numbers outside range, boundary values (min, max), and non-numeric strings; verify validation results.

### Property 10: Date Ordering Validation

*For any* two datetime values (start, end), validation SHALL return true if and only if start < end.

**Validates: Requirements 6.5**

**Rationale**: Exam scheduling requires that start time precedes end time to ensure logical temporal ordering.

**Test Strategy**: Generate random datetime pairs including valid orderings (start < end), invalid orderings (start ≥ end), and equal times; verify validation results.

### Property 11: Duration Range Validation

*For any* numeric input representing minutes, validation SHALL return true if and only if the input is an integer in the range [1, 480].

**Validates: Requirements 6.6**

**Rationale**: Exam duration must be positive and within reasonable bounds (up to 8 hours) to ensure practical exam administration.

**Test Strategy**: Generate random numeric inputs including valid durations (1-480), zero, negative numbers, values > 480, decimals, and non-numeric strings; verify validation results.

### Property 12: Score Calculation Non-Negativity

*For any* valid exam submission with answers and correct answers, the calculated total score SHALL always be non-negative.

**Validates: Requirements 12.1, 12.2**

**Rationale**: Scores represent earned points and cannot be negative—even with all wrong answers, the minimum score is zero.

**Test Strategy**: Generate random exam configurations including all wrong answers, all correct answers, and mixed results; verify all calculated scores ≥ 0.

### Property 13: Percentage Calculation Monotonicity

*For any* fixed total possible points, if score1 > score2, then percentage1 > percentage2.

**Validates: Requirements 12.3**

**Rationale**: Percentage calculation must preserve ordering—higher raw scores must result in higher percentages.

**Test Strategy**: Generate pairs of scores with same total possible points where score1 > score2; verify percentage1 > percentage2 for all pairs.

### Testing Strategy for Properties

**Property-Based Testing Configuration:**
- **Framework**: Google Apps Script testing with property-based testing library (e.g., JSVerify or custom implementation)
- **Iterations**: Minimum 100 test cases per property with randomized inputs
- **Test Organization**: Each property implemented as a separate test function in Utils.test.gs
- **Tag Format**: `// Feature: smart-quiz-system, Property {number}: {property_title}`

**Example Property Test Structure:**
```javascript
// Feature: smart-quiz-system, Property 1: Password Hashing Consistency
function testPasswordHashingConsistency() {
  for (let i = 0; i < 100; i++) {
    const password = generateRandomPassword();
    const hash1 = hashPassword(password);
    const hash2 = hashPassword(password);
    
    assertEqual(hash1, hash2, "Hashes should be identical");
    assertNotEqual(hash1, password, "Hash should differ from password");
  }
}
```

**Integration with Overall Testing Strategy:**
- Property-based tests complement unit tests by providing comprehensive input coverage
- Unit tests focus on specific examples and edge cases
- Property tests verify universal behaviors across randomized inputs
- Both are necessary for complete validation of utility functions


## Error Handling

### Error Categories

#### 1. Authentication Errors
- **Invalid Credentials**: Username atau password salah
- **Session Expired**: Session timeout setelah 8 jam
- **Unauthorized Access**: User mencoba akses fitur di luar role-nya
- **Concurrent Session**: User sudah login di device lain

**Handling Strategy:**
- Display user-friendly message via SweetAlert2
- Redirect ke login page untuk session issues
- Log attempt di audit trail
- No sensitive information dalam error message

#### 2. Validation Errors
- **Required Field Missing**: Field wajib tidak diisi
- **Invalid Format**: Email, date, atau numeric format salah
- **Out of Range**: Nilai di luar range yang diperbolehkan
- **Duplicate Entry**: Username atau email sudah ada
- **Business Rule Violation**: Misal start_date > end_date

**Handling Strategy:**
- Client-side validation untuk immediate feedback
- Server-side validation sebagai final check
- Specific error messages per field
- Highlight invalid fields dengan Bootstrap validation classes
- Prevent form submission sampai valid

#### 3. Database Errors
- **Connection Failed**: Tidak bisa akses Google Spreadsheet
- **Sheet Not Found**: Sheet yang dibutuhkan tidak ada
- **Data Corruption**: Data format tidak sesuai expected
- **Quota Exceeded**: Google Apps Script quota limit

**Handling Strategy:**
- Retry mechanism untuk transient errors (max 3 attempts)
- Graceful degradation untuk non-critical features
- Log error details dengan stack trace
- Display generic message ke user, detail ke admin
- Automatic recovery untuk transient issues


#### 4. Business Logic Errors
- **Ujian Not Available**: Siswa coba akses ujian di luar time window
- **Already Completed**: Siswa coba retake ujian yang sudah selesai
- **Cannot Modify**: Guru coba edit ujian yang sudah dimulai
- **Cannot Delete**: Admin coba delete soal yang digunakan ujian aktif
- **Insufficient Permissions**: User coba akses resource milik user lain

**Handling Strategy:**
- Check preconditions sebelum operation
- Return descriptive error message
- Suggest alternative actions
- Log attempt untuk audit

#### 5. Quiz Engine Errors
- **Fullscreen Declined**: Siswa menolak fullscreen mode
- **Time Expired**: Duration habis saat siswa masih mengerjakan
- **Violation Limit**: Warning count mencapai 3
- **Network Interruption**: Connection lost saat ujian
- **Answer Save Failed**: Gagal save answer ke database

**Handling Strategy:**
- Fullscreen declined: Prevent exam start, show instruction
- Time expired: Auto-submit dengan saved answers
- Violation limit: Auto-submit dengan penalty
- Network interruption: Queue answers locally, sync when reconnected
- Save failed: Retry with exponential backoff, alert siswa

#### 6. Export/Report Errors
- **Generation Failed**: PDF/Excel generation error
- **Template Not Found**: Report template missing
- **Data Too Large**: Dataset exceeds export limits
- **Permission Denied**: User tidak punya akses ke data

**Handling Strategy:**
- Validate data size before generation
- Provide progress indicator untuk large exports
- Offer alternative formats jika satu gagal
- Log error details untuk debugging

### Error Response Format

**Server Response Structure:**
```javascript
{
  success: boolean,
  data: object | null,
  error: {
    code: string,        // Error code untuk programmatic handling
    message: string,     // User-friendly message
    field: string,       // Field yang error (untuk validation)
    details: object      // Additional details (tidak ditampilkan ke user)
  }
}
```

**Error Codes:**
- `AUTH_001`: Invalid credentials
- `AUTH_002`: Session expired
- `AUTH_003`: Unauthorized access
- `VAL_001`: Required field missing
- `VAL_002`: Invalid format
- `VAL_003`: Out of range
- `VAL_004`: Duplicate entry
- `DB_001`: Database connection failed
- `DB_002`: Data not found
- `BIZ_001`: Business rule violation
- `QE_001`: Quiz engine error
- `EXP_001`: Export generation failed


### Error Logging

**Log Entry Structure:**
```javascript
{
  timestamp: ISO8601,
  level: "ERROR" | "WARNING" | "INFO",
  userId: string,
  sessionId: string,
  errorCode: string,
  message: string,
  stackTrace: string,
  context: {
    function: string,
    parameters: object,
    userAgent: string,
    ipAddress: string
  }
}
```

**Logging Strategy:**
- All errors logged ke log_aktivitas sheet
- Critical errors: Email notification ke admin
- Stack traces: Logged tapi tidak ditampilkan ke user
- PII (passwords, session IDs): Never logged
- Retention: 365 days minimum

### User-Facing Error Messages

**Principles:**
1. **Clear and Concise**: Explain what went wrong dalam bahasa sederhana
2. **Actionable**: Suggest what user should do next
3. **Non-Technical**: Avoid technical jargon dan stack traces
4. **Secure**: Never expose sensitive system information
5. **Consistent**: Use SweetAlert2 untuk consistent presentation

**Examples:**

```javascript
// Good Error Messages
"Username atau password salah. Silakan coba lagi."
"Sesi Anda telah berakhir. Silakan login kembali."
"Ujian ini belum dimulai. Silakan kembali pada 15 Mei 2024 pukul 09:00."
"Anda telah menyelesaikan ujian ini. Nilai Anda: 85%"
"Durasi ujian harus antara 1-480 menit."

// Bad Error Messages (Avoid)
"Error: NullPointerException at line 245"
"Database query failed: SELECT * FROM users WHERE..."
"Session token invalid: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Recovery Mechanisms

#### Automatic Recovery
- **Transient Errors**: Retry dengan exponential backoff
- **Network Issues**: Queue operations, sync when reconnected
- **Session Timeout**: Prompt re-authentication tanpa data loss
- **Partial Failures**: Complete successful operations, report failures

#### Manual Recovery
- **Data Corruption**: Admin restore dari backup
- **Configuration Issues**: Admin fix via settings
- **User Errors**: Provide undo functionality where possible
- **System Errors**: Admin manual intervention dengan documented procedures


## Testing Strategy

### Overview

Smart Quiz System memerlukan comprehensive testing strategy yang mencakup berbagai aspek dari authentication hingga anti-cheat mechanisms. Karena sistem ini adalah web application dengan heavy UI interactions, database operations, dan infrastructure components, testing strategy akan fokus pada:

1. **Unit Tests**: Testing individual functions dan business logic
2. **Integration Tests**: Testing interactions antara modules dan database
3. **UI Tests**: Testing user interface dan interactions
4. **End-to-End Tests**: Testing complete user workflows
5. **Security Tests**: Testing authentication, authorization, dan anti-cheat features
6. **Performance Tests**: Testing system under load

**Note on Property-Based Testing**: Sistem ini **tidak cocok** untuk comprehensive property-based testing karena mayoritas requirements melibatkan:
- UI rendering dan interactions (tidak testable sebagai pure functions)
- CRUD operations dengan side effects (database writes)
- Infrastructure configuration (Google Apps Script deployment)
- Session management dan state (external dependencies)
- Real-time monitoring (external system behavior)

Namun, beberapa utility functions yang pure dan stateless dapat menggunakan property-based testing approach untuk validation logic dan calculations.

### Unit Testing

**Scope**: Individual functions dalam Utils.gs dan business logic functions

**Test Framework**: Google Apps Script testing dengan QUnit atau Jasmine

**Test Categories:**

#### 1. Validation Functions
```javascript
// Example unit tests
function testValidateEmail() {
  // Valid emails
  assertEqual(validateEmail("user@example.com"), true);
  assertEqual(validateEmail("test.user+tag@domain.co.id"), true);
  
  // Invalid emails
  assertEqual(validateEmail("invalid"), false);
  assertEqual(validateEmail("@example.com"), false);
  assertEqual(validateEmail("user@"), false);
}

function testValidateNumeric() {
  assertEqual(validateNumeric(50, 1, 100), true);
  assertEqual(validateNumeric(0, 1, 100), false);
  assertEqual(validateNumeric(101, 1, 100), false);
  assertEqual(validateNumeric("abc", 1, 100), false);
}

function testSanitizeInput() {
  assertEqual(sanitizeInput("<script>alert('xss')</script>"), "");
  assertEqual(sanitizeInput("Normal text"), "Normal text");
  assertEqual(sanitizeInput("<b>Bold</b>"), "Bold");
}
```

**Coverage Target**: 80% code coverage untuk Utils.gs


#### 2. Scoring Calculation
```javascript
function testCalculateScore() {
  const answers = {
    "soal1": "A",
    "soal2": "B",
    "soal3": "C"
  };
  
  const correctAnswers = {
    "soal1": "A",  // Correct
    "soal2": "C",  // Wrong
    "soal3": "C"   // Correct
  };
  
  const points = {
    "soal1": 10,
    "soal2": 20,
    "soal3": 10
  };
  
  const result = calculateScore(answers, correctAnswers, points);
  
  assertEqual(result.totalScore, 20);  // 10 + 10
  assertEqual(result.percentage, 50);  // 20/40 * 100
  assertEqual(result.passFailStatus, "Fail");  // Assuming 60% passing
}
```

#### 3. Password Hashing
```javascript
function testHashPassword() {
  const password = "SecurePass123";
  const hash1 = hashPassword(password);
  const hash2 = hashPassword(password);
  
  // Same password should produce same hash
  assertEqual(hash1, hash2);
  
  // Hash should be different from original
  assertNotEqual(hash1, password);
  
  // Hash should be 64 chars (SHA-256)
  assertEqual(hash1.length, 64);
}
```

#### 4. Date Validation
```javascript
function testValidateUjianDates() {
  const validStart = "2024-05-15T09:00:00";
  const validEnd = "2024-05-15T11:00:00";
  const invalidEnd = "2024-05-15T08:00:00";
  
  assertEqual(validateUjianDates(validStart, validEnd), true);
  assertEqual(validateUjianDates(validStart, invalidEnd), false);
}
```

### Integration Testing

**Scope**: Testing interactions between modules dan database operations

**Test Categories:**

#### 1. Authentication Flow
```javascript
function testLoginFlow() {
  // Setup: Create test user
  const testUser = createUser("testuser", "password123", 
                               "Test User", "test@example.com", "Siswa");
  
  // Test: Login dengan valid credentials
  const loginResult = login("testuser", "password123");
  assertEqual(loginResult.success, true);
  assertEqual(loginResult.role, "Siswa");
  assertNotNull(loginResult.sessionId);
  
  // Test: Validate session
  const sessionValid = validateSession(loginResult.sessionId);
  assertEqual(sessionValid.valid, true);
  
  // Test: Logout
  const logoutResult = logout(loginResult.sessionId);
  assertEqual(logoutResult.success, true);
  
  // Test: Session should be invalid after logout
  const sessionInvalid = validateSession(loginResult.sessionId);
  assertEqual(sessionInvalid.valid, false);
  
  // Cleanup: Delete test user
  deleteUser(testUser.id);
}
```


#### 2. Soal CRUD Operations
```javascript
function testSoalCRUD() {
  // Setup: Create test guru
  const guru = createUser("testguru", "pass123", "Test Guru", 
                          "guru@test.com", "Guru");
  
  // Test: Create soal
  const soalData = {
    questionText: "What is 2+2?",
    optionA: "3",
    optionB: "4",
    optionC: "5",
    optionD: "",
    optionE: "",
    correctAnswer: "B",
    subject: "Math",
    difficultyLevel: "Easy",
    points: 10
  };
  
  const soal = createSoal(soalData, guru.id);
  assertNotNull(soal.id);
  
  // Test: Read soal
  const retrieved = getSoalById(soal.id);
  assertEqual(retrieved.questionText, "What is 2+2?");
  assertEqual(retrieved.correctAnswer, "B");
  
  // Test: Update soal
  const updated = updateSoal(soal.id, { points: 15 });
  assertEqual(updated.points, 15);
  
  // Test: Delete soal
  const deleted = deleteSoal(soal.id);
  assertEqual(deleted.success, true);
  
  // Cleanup
  deleteUser(guru.id);
}
```

#### 3. Ujian Creation and Availability
```javascript
function testUjianAvailability() {
  // Setup: Create guru and soal
  const guru = createTestGuru();
  const soal1 = createTestSoal(guru.id);
  const soal2 = createTestSoal(guru.id);
  
  // Create ujian (starts in 1 hour, ends in 3 hours)
  const now = new Date();
  const startTime = new Date(now.getTime() + 60*60*1000);
  const endTime = new Date(now.getTime() + 3*60*60*1000);
  
  const ujian = createUjian({
    title: "Test Exam",
    startDatetime: startTime.toISOString(),
    endDatetime: endTime.toISOString(),
    durationMinutes: 60,
    soalIds: [soal1.id, soal2.id].join(","),
    guruId: guru.id
  });
  
  // Test: Ujian should not be available yet
  const siswa = createTestSiswa();
  const available = getAvailableUjian(siswa.id);
  assertEqual(available.length, 0);
  
  // Simulate time passing (mock current time to be within window)
  // This would require time mocking capability
  
  // Cleanup
  cleanup([guru.id, siswa.id, soal1.id, soal2.id, ujian.id]);
}
```


#### 4. Auto-Scoring
```javascript
function testAutoScoring() {
  // Setup: Create complete exam scenario
  const guru = createTestGuru();
  const siswa = createTestSiswa();
  
  const soal1 = createSoal({
    questionText: "Q1",
    optionA: "A", optionB: "B",
    correctAnswer: "A",
    points: 10,
    guruId: guru.id
  });
  
  const soal2 = createSoal({
    questionText: "Q2",
    optionA: "A", optionB: "B",
    correctAnswer: "B",
    points: 20,
    guruId: guru.id
  });
  
  const ujian = createActiveUjian(guru.id, [soal1.id, soal2.id]);
  
  // Test: Submit answers
  const answers = {};
  answers[soal1.id] = "A";  // Correct
  answers[soal2.id] = "A";  // Wrong
  
  const result = submitUjian(siswa.id, ujian.id, answers);
  
  assertEqual(result.success, true);
  assertEqual(result.score, 10);  // Only soal1 correct
  assertEqual(result.percentage, 33.33);  // 10/30 * 100
  assertEqual(result.passFailStatus, "Fail");  // Below 60%
  
  // Verify hasil stored in database
  const hasil = getHasilBySiswaAndUjian(siswa.id, ujian.id);
  assertEqual(hasil.score, 10);
  assertEqual(hasil.percentage, 33.33);
  
  // Cleanup
  cleanup([guru.id, siswa.id, soal1.id, soal2.id, ujian.id, hasil.id]);
}
```

### UI Testing

**Scope**: Testing user interface components dan interactions

**Test Framework**: Selenium WebDriver atau Puppeteer

**Test Categories:**

#### 1. Login Page
- Display login form dengan username dan password fields
- Submit button enabled only when both fields filled
- Show error message untuk invalid credentials
- Redirect ke appropriate dashboard setelah successful login
- Remember me checkbox functionality

#### 2. Dashboard Navigation
- Display correct navigation items based on role
- Active page highlighted dalam navigation
- User name dan role displayed di navbar
- Logout button works correctly

#### 3. Form Validation
- Required fields marked dengan asterisk
- Real-time validation feedback
- Submit button disabled until form valid
- Error messages displayed below invalid fields
- Success message after successful submission

#### 4. Responsive Design
- Layout adapts to different screen sizes
- Touch targets minimum 44x44px pada mobile
- No horizontal scrolling pada mobile
- Readable text sizes across devices


### End-to-End Testing

**Scope**: Complete user workflows dari start to finish

**Test Scenarios:**

#### 1. Complete Exam Workflow
```
1. Guru creates soal bank (5 questions)
2. Guru creates ujian dengan selected soal
3. Siswa logs in dan sees available ujian
4. Siswa starts ujian (fullscreen enforced)
5. Siswa answers all questions
6. Siswa submits ujian
7. System calculates score automatically
8. Siswa views hasil dengan detailed answers
9. Guru views hasil statistics
10. Pengawas reviews audit trail
```

#### 2. Anti-Cheat Workflow
```
1. Siswa starts ujian dengan anti-cheat enabled
2. Siswa attempts to exit fullscreen → Warning 1
3. Siswa switches tab → Warning 2
4. Siswa tries to copy question text → Blocked
5. Siswa switches tab again → Warning 3
6. System auto-submits ujian
7. Pengawas sees violation in monitoring dashboard
8. Violation logged in audit trail
```

#### 3. Import and Export Workflow
```
1. Guru prepares Excel file dengan 50 soal
2. Guru imports file via upload
3. System validates dan imports soal
4. Guru creates ujian dengan imported soal
5. Multiple siswa complete ujian
6. Guru exports hasil to Excel
7. Admin exports system statistics to PDF
```

### Security Testing

**Test Categories:**

#### 1. Authentication Security
- Password hashing verification
- Session timeout enforcement
- Concurrent session prevention
- Brute force protection (rate limiting)
- SQL injection prevention (N/A for Spreadsheet, but test input sanitization)

#### 2. Authorization Testing
- Role-based access control enforcement
- Prevent horizontal privilege escalation (user accessing other user's data)
- Prevent vertical privilege escalation (siswa accessing admin functions)
- API endpoint authorization checks

#### 3. Input Validation
- XSS attack prevention
- Script injection prevention
- File upload validation (for import feature)
- SQL injection prevention (sanitization)
- Command injection prevention

#### 4. Anti-Cheat Testing
- Fullscreen enforcement
- Tab switching detection accuracy
- Copy-paste blocking effectiveness
- Right-click blocking
- Keyboard shortcut blocking
- DevTools detection (F12, Ctrl+Shift+I)
- Warning system accuracy
- Auto-submit trigger verification


### Performance Testing

**Test Scenarios:**

#### 1. Load Testing
- **Concurrent Users**: 100 users simultaneously accessing system
- **Expected Response Time**: < 3 seconds untuk page loads
- **Database Operations**: < 2 seconds untuk queries
- **Metrics**: Response time, throughput, error rate

#### 2. Stress Testing
- **Peak Load**: 200+ concurrent users
- **Identify Breaking Point**: Maximum users before degradation
- **Recovery Testing**: System recovery after overload

#### 3. Database Performance
- **Large Dataset**: 10,000 soal records
- **Search Performance**: < 3 seconds untuk filtered searches
- **Statistics Generation**: < 5 seconds dengan 50,000 hasil records
- **Index Optimization**: Verify indexes improve query performance

#### 4. Real-Time Features
- **Monitoring Refresh**: 10-second auto-refresh performs smoothly
- **Answer Saving**: Real-time saves complete within 1 second
- **Violation Detection**: Immediate detection dan logging

### Test Data Management

**Test Data Requirements:**

1. **User Accounts**
   - Admin: 2 accounts
   - Guru: 5 accounts
   - Pengawas: 3 accounts
   - Siswa: 50 accounts

2. **Soal Bank**
   - 100 questions across 5 subjects
   - Mix of difficulty levels (Easy: 40, Medium: 40, Hard: 20)
   - Various point values (5, 10, 15, 20)

3. **Ujian Configurations**
   - 10 active ujian
   - 20 completed ujian
   - Mix of anti-cheat enabled/disabled

4. **Hasil Records**
   - 500 completed exam results
   - Range of scores (0-100%)
   - Various violation counts (0-3)

**Test Data Generation:**
- Automated scripts untuk generate test data
- Faker library untuk realistic names dan emails
- Seed data untuk consistent testing
- Cleanup scripts untuk reset test environment


### Testing Tools and Frameworks

**Backend Testing:**
- Google Apps Script testing framework
- QUnit atau Jasmine untuk unit tests
- Custom test runner untuk integration tests

**Frontend Testing:**
- Selenium WebDriver untuk UI automation
- Puppeteer untuk headless browser testing
- Jest untuk JavaScript unit tests

**Performance Testing:**
- Apache JMeter untuk load testing
- Google Apps Script execution logs untuk monitoring
- Custom performance monitoring scripts

**Security Testing:**
- OWASP ZAP untuk vulnerability scanning
- Manual penetration testing
- Code review untuk security issues

### Continuous Testing Strategy

**Pre-Deployment:**
1. Run all unit tests
2. Run integration tests
3. Run critical E2E scenarios
4. Security scan
5. Performance baseline check

**Post-Deployment:**
1. Smoke tests pada production
2. Monitor error logs
3. Performance monitoring
4. User acceptance testing

**Regression Testing:**
- Run full test suite sebelum major releases
- Automated regression tests untuk critical paths
- Manual testing untuk new features

### Test Coverage Goals

- **Unit Tests**: 80% code coverage untuk business logic
- **Integration Tests**: All module interactions covered
- **UI Tests**: All user-facing pages dan forms
- **E2E Tests**: Top 10 critical user workflows
- **Security Tests**: All authentication dan authorization paths
- **Performance Tests**: All high-traffic endpoints

### Requirements Validation Matrix

Setiap requirement akan divalidasi melalui kombinasi test types:

| Requirement | Unit | Integration | UI | E2E | Security | Performance |
|-------------|------|-------------|----|----|----------|-------------|
| Req 1: Authentication | ✓ | ✓ | ✓ | ✓ | ✓ | - |
| Req 2: RBAC | ✓ | ✓ | ✓ | ✓ | ✓ | - |
| Req 3: User Management | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 4: Soal Management | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 5: Soal Import | ✓ | ✓ | ✓ | ✓ | ✓ | - |
| Req 6: Ujian Creation | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 7: Ujian Availability | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 8: Fullscreen | - | ✓ | ✓ | ✓ | ✓ | - |
| Req 9: Tab Switching | - | ✓ | ✓ | ✓ | ✓ | - |
| Req 10: Copy-Paste Block | - | - | ✓ | ✓ | ✓ | - |
| Req 11: Answer Submission | ✓ | ✓ | ✓ | ✓ | - | ✓ |
| Req 12: Auto Scoring | ✓ | ✓ | - | ✓ | - | - |
| Req 13: Monitoring | - | ✓ | ✓ | ✓ | - | ✓ |
| Req 14: Results (Guru) | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 15: Results (Siswa) | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 16: Statistics | ✓ | ✓ | ✓ | ✓ | - | ✓ |
| Req 17: Export PDF | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 18: Export Excel | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 19: Exam Card | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 20: Audit Trail | ✓ | ✓ | ✓ | ✓ | - | ✓ |
| Req 21: Input Validation | ✓ | ✓ | ✓ | ✓ | ✓ | - |
| Req 22: Session Mgmt | ✓ | ✓ | - | ✓ | ✓ | - |
| Req 23: Responsive | - | - | ✓ | ✓ | - | - |
| Req 24: Performance | - | - | - | - | - | ✓ |
| Req 25: Availability | - | ✓ | - | ✓ | - | ✓ |
| Req 26: Backup | - | ✓ | ✓ | ✓ | - | - |
| Req 27: Error Handling | ✓ | ✓ | ✓ | ✓ | - | - |
| Req 28: Schema Integrity | - | ✓ | - | - | - | - |
| Req 29: UI Consistency | - | - | ✓ | ✓ | - | - |
| Req 30: Deployment | - | - | - | ✓ | - | - |


## Detailed Component Design

### Quiz Engine Architecture

Quiz Engine adalah komponen paling critical dalam sistem karena menangani exam execution dengan anti-cheat features.

```mermaid
sequenceDiagram
    participant S as Siswa Browser
    participant QE as Quiz Engine (Client)
    participant GAS as Google Apps Script
    participant DB as Spreadsheet DB
    
    S->>QE: Start Exam
    QE->>QE: Request Fullscreen
    alt Fullscreen Accepted
        QE->>GAS: startUjian(siswaId, ujianId)
        GAS->>DB: Get ujian config & soal
        DB-->>GAS: Return data
        GAS-->>QE: Exam data
        QE->>QE: Initialize anti-cheat listeners
        QE->>S: Display first question
        
        loop During Exam
            S->>QE: Select answer
            QE->>GAS: saveAnswer(siswaId, ujianId, soalId, answer)
            GAS->>DB: Update hasil.answers
            
            alt Violation Detected
                QE->>QE: Increment warning
                QE->>GAS: logViolation(siswaId, ujianId, type)
                GAS->>DB: Insert log_aktivitas
                QE->>S: Show warning alert
                
                alt Warning >= 3
                    QE->>GAS: autoSubmitUjian(siswaId, ujianId)
                    GAS->>DB: Calculate & save score
                    QE->>S: Show violation message
                end
            end
        end
        
        alt Time Expired OR Manual Submit
            QE->>GAS: submitUjian(siswaId, ujianId, answers)
            GAS->>DB: Calculate score
            GAS->>DB: Update hasil
            DB-->>GAS: Success
            GAS-->>QE: Score & result
            QE->>S: Show result page
        end
    else Fullscreen Declined
        QE->>S: Show error message
    end
```


### Anti-Cheat Implementation Details

#### Client-Side JavaScript (ujian.html)

```javascript
// Fullscreen Management
function requestFullscreen() {
  const elem = document.documentElement;
  if (elem.requestFullscreen) {
    elem.requestFullscreen();
  } else if (elem.webkitRequestFullscreen) {
    elem.webkitRequestFullscreen();
  } else if (elem.msRequestFullscreen) {
    elem.msRequestFullscreen();
  }
}

// Fullscreen Exit Detection
document.addEventListener('fullscreenchange', function() {
  if (!document.fullscreenElement) {
    handleViolation('FULLSCREEN_EXIT');
  }
});

// Tab Switching Detection
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    handleViolation('TAB_SWITCH');
  }
});

// Window Blur Detection (alternative tab switch detection)
window.addEventListener('blur', function() {
  handleViolation('WINDOW_BLUR');
});

// Copy-Paste Blocking
document.addEventListener('copy', function(e) {
  e.preventDefault();
  return false;
});

document.addEventListener('paste', function(e) {
  e.preventDefault();
  return false;
});

document.addEventListener('cut', function(e) {
  e.preventDefault();
  return false;
});

// Right-Click Blocking
document.addEventListener('contextmenu', function(e) {
  e.preventDefault();
  return false;
});

// Keyboard Shortcut Blocking
document.addEventListener('keydown', function(e) {
  // Block F12 (DevTools)
  if (e.keyCode === 123) {
    e.preventDefault();
    return false;
  }
  
  // Block Ctrl+Shift+I (DevTools)
  if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
    e.preventDefault();
    return false;
  }
  
  // Block Ctrl+U (View Source)
  if (e.ctrlKey && e.keyCode === 85) {
    e.preventDefault();
    return false;
  }
  
  // Block Ctrl+S (Save)
  if (e.ctrlKey && e.keyCode === 83) {
    e.preventDefault();
    return false;
  }
  
  // Block Ctrl+P (Print)
  if (e.ctrlKey && e.keyCode === 80) {
    e.preventDefault();
    return false;
  }
  
  // Block Ctrl+A (Select All)
  if (e.ctrlKey && e.keyCode === 65) {
    e.preventDefault();
    return false;
  }
});

// Text Selection Blocking
document.addEventListener('selectstart', function(e) {
  if (e.target.classList.contains('question-text')) {
    e.preventDefault();
    return false;
  }
});

// Violation Handler
let warningCount = 0;
function handleViolation(violationType) {
  warningCount++;
  
  // Log violation to server
  google.script.run
    .withSuccessHandler(function(response) {
      if (response.shouldAutoSubmit) {
        autoSubmitExam();
      }
    })
    .logViolation(siswaId, ujianId, violationType, {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    });
  
  // Show warning to student
  Swal.fire({
    icon: 'warning',
    title: 'Peringatan!',
    text: `Pelanggaran terdeteksi: ${violationType}. Peringatan ${warningCount}/3`,
    confirmButtonText: 'OK'
  });
  
  // Auto-submit if 3 warnings
  if (warningCount >= 3) {
    autoSubmitExam();
  }
}
```


### Real-Time Monitoring Implementation

#### Pengawas Dashboard (pengawas.html)

```javascript
// Auto-refresh monitoring data every 10 seconds
let monitoringInterval;

function startMonitoring() {
  // Initial load
  loadMonitoringData();
  
  // Set up auto-refresh
  monitoringInterval = setInterval(function() {
    loadMonitoringData();
  }, 10000); // 10 seconds
}

function loadMonitoringData() {
  google.script.run
    .withSuccessHandler(function(data) {
      updateMonitoringTable(data.activeParticipants);
      highlightViolations(data.recentViolations);
    })
    .withFailureHandler(function(error) {
      console.error('Failed to load monitoring data:', error);
    })
    .getMonitoringData();
}

function updateMonitoringTable(participants) {
  const tbody = document.getElementById('monitoring-table-body');
  tbody.innerHTML = '';
  
  participants.forEach(function(p) {
    const row = document.createElement('tr');
    
    // Highlight if violations
    if (p.warningCount > 0) {
      row.classList.add('table-warning');
    }
    
    row.innerHTML = `
      <td>${p.siswaName}</td>
      <td>${p.ujianTitle}</td>
      <td>${formatTime(p.startTime)}</td>
      <td>${formatDuration(p.elapsedTime)}</td>
      <td>
        <span class="badge bg-${p.warningCount === 0 ? 'success' : 'danger'}">
          ${p.warningCount}
        </span>
      </td>
      <td>${p.status}</td>
      <td>
        <button class="btn btn-sm btn-info" onclick="viewViolations('${p.siswaId}', '${p.ujianId}')">
          <i class="fas fa-eye"></i> Detail
        </button>
        <button class="btn btn-sm btn-danger" onclick="terminateExam('${p.siswaId}', '${p.ujianId}')">
          <i class="fas fa-stop"></i> Terminate
        </button>
      </td>
    `;
    
    tbody.appendChild(row);
  });
}

function viewViolations(siswaId, ujianId) {
  google.script.run
    .withSuccessHandler(function(violations) {
      showViolationModal(violations);
    })
    .getViolationHistory(siswaId, ujianId);
}

function terminateExam(siswaId, ujianId) {
  Swal.fire({
    title: 'Terminate Exam?',
    text: 'This will force submit the exam for this student.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, terminate',
    cancelButtonText: 'Cancel'
  }).then(function(result) {
    if (result.isConfirmed) {
      google.script.run
        .withSuccessHandler(function(response) {
          Swal.fire('Terminated', 'Exam has been terminated', 'success');
          loadMonitoringData();
        })
        .manuallyTerminateExam(siswaId, ujianId, 'Terminated by pengawas');
    }
  });
}

// Stop monitoring when leaving page
window.addEventListener('beforeunload', function() {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
  }
});
```


### Session Management Implementation

#### Server-Side (Auth.gs)

```javascript
// Session storage using PropertiesService
const SESSION_EXPIRY_HOURS = 8;

function createSession(userId, role) {
  const sessionId = Utilities.getUuid();
  const expiresAt = new Date().getTime() + (SESSION_EXPIRY_HOURS * 60 * 60 * 1000);
  
  const sessionData = {
    userId: userId,
    role: role,
    expiresAt: expiresAt,
    createdAt: new Date().getTime()
  };
  
  // Store in user properties
  const userProperties = PropertiesService.getUserProperties();
  userProperties.setProperty('session_' + sessionId, JSON.stringify(sessionData));
  
  // Prevent concurrent sessions - invalidate old sessions for this user
  invalidateUserSessions(userId, sessionId);
  
  return {
    sessionId: sessionId,
    expiresAt: expiresAt
  };
}

function validateSession(sessionId) {
  const userProperties = PropertiesService.getUserProperties();
  const sessionDataStr = userProperties.getProperty('session_' + sessionId);
  
  if (!sessionDataStr) {
    return { valid: false, message: 'Session not found' };
  }
  
  const sessionData = JSON.parse(sessionDataStr);
  const now = new Date().getTime();
  
  if (now > sessionData.expiresAt) {
    // Session expired
    userProperties.deleteProperty('session_' + sessionId);
    return { valid: false, message: 'Session expired' };
  }
  
  return {
    valid: true,
    userId: sessionData.userId,
    role: sessionData.role
  };
}

function invalidateUserSessions(userId, exceptSessionId) {
  const userProperties = PropertiesService.getUserProperties();
  const allProperties = userProperties.getProperties();
  
  for (let key in allProperties) {
    if (key.startsWith('session_')) {
      const sessionData = JSON.parse(allProperties[key]);
      if (sessionData.userId === userId && key !== 'session_' + exceptSessionId) {
        userProperties.deleteProperty(key);
      }
    }
  }
}

function logout(sessionId) {
  const userProperties = PropertiesService.getUserProperties();
  userProperties.deleteProperty('session_' + sessionId);
  
  return { success: true };
}

// Cleanup expired sessions (run periodically via trigger)
function cleanupExpiredSessions() {
  const userProperties = PropertiesService.getUserProperties();
  const allProperties = userProperties.getProperties();
  const now = new Date().getTime();
  
  let cleanedCount = 0;
  
  for (let key in allProperties) {
    if (key.startsWith('session_')) {
      const sessionData = JSON.parse(allProperties[key]);
      if (now > sessionData.expiresAt) {
        userProperties.deleteProperty(key);
        cleanedCount++;
      }
    }
  }
  
  Logger.log('Cleaned up ' + cleanedCount + ' expired sessions');
}
```


### Database Access Layer

#### Utils.gs - Database Operations

```javascript
// Get spreadsheet and sheet references
function getSpreadsheet() {
  const SPREADSHEET_ID = PropertiesService.getScriptProperties()
    .getProperty('SPREADSHEET_ID');
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getSheetByName(sheetName) {
  const ss = getSpreadsheet();
  return ss.getSheetByName(sheetName);
}

// Generate unique ID
function getNextId(sheetName) {
  return Utilities.getUuid();
}

// Find row by ID
function findRowById(sheet, id) {
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) { // Skip header row
    if (data[i][0] === id) {
      return i + 1; // Return 1-based row number
    }
  }
  
  return -1; // Not found
}

// Get all rows as objects
function getRowsAsObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = [];
  
  for (let i = 1; i < data.length; i++) {
    const row = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = data[i][j];
    }
    rows.push(row);
  }
  
  return rows;
}

// Insert new row
function insertRow(sheet, rowData) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const values = headers.map(function(header) {
    return rowData[header] !== undefined ? rowData[header] : '';
  });
  
  sheet.appendRow(values);
  return true;
}

// Update existing row
function updateRow(sheet, rowIndex, rowData) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  headers.forEach(function(header, colIndex) {
    if (rowData[header] !== undefined) {
      sheet.getRange(rowIndex, colIndex + 1).setValue(rowData[header]);
    }
  });
  
  return true;
}

// Delete row
function deleteRow(sheet, rowIndex) {
  sheet.deleteRow(rowIndex);
  return true;
}

// Query with filters
function queryRows(sheet, filters) {
  const rows = getRowsAsObjects(sheet);
  
  return rows.filter(function(row) {
    for (let key in filters) {
      if (row[key] !== filters[key]) {
        return false;
      }
    }
    return true;
  });
}

// Batch operations for performance
function batchInsertRows(sheet, rowsData) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  const values = rowsData.map(function(rowData) {
    return headers.map(function(header) {
      return rowData[header] !== undefined ? rowData[header] : '';
    });
  });
  
  if (values.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, values.length, headers.length)
      .setValues(values);
  }
  
  return true;
}
```


## Security Considerations

### Authentication Security

1. **Password Storage**
   - Never store plain text passwords
   - Use SHA-256 hashing (minimum)
   - Consider adding salt for enhanced security
   - Implement password strength requirements

2. **Session Security**
   - Generate cryptographically secure session IDs (UUID v4)
   - Set appropriate session timeout (8 hours)
   - Invalidate sessions on logout
   - Prevent session fixation attacks
   - Implement CSRF protection for state-changing operations

3. **Brute Force Protection**
   - Implement rate limiting on login attempts
   - Lock account after N failed attempts
   - Add CAPTCHA after multiple failures
   - Log suspicious login patterns

### Authorization Security

1. **Role-Based Access Control**
   - Validate user role on every request
   - Implement principle of least privilege
   - Check authorization at both client and server
   - Prevent privilege escalation

2. **Resource Access Control**
   - Verify user owns resource before allowing access
   - Implement row-level security for database queries
   - Validate foreign key relationships
   - Prevent horizontal privilege escalation

### Input Validation Security

1. **XSS Prevention**
   - Sanitize all user inputs
   - Escape HTML special characters
   - Use Content Security Policy headers
   - Validate input format and length

2. **Injection Prevention**
   - Parameterize database queries (though Spreadsheet API is safe)
   - Validate and sanitize file uploads
   - Prevent command injection in server-side code
   - Validate JSON input structure

3. **File Upload Security**
   - Validate file type and extension
   - Limit file size
   - Scan for malicious content
   - Store files securely

### Data Security

1. **Data Encryption**
   - Use HTTPS for all communications (enforced by Google Apps Script)
   - Encrypt sensitive data at rest if needed
   - Secure API keys and credentials

2. **Data Privacy**
   - Implement data access logging
   - Comply with privacy regulations
   - Provide data export/deletion capabilities
   - Minimize data collection

3. **Audit Trail**
   - Log all security-relevant events
   - Include timestamp, user, action, and result
   - Protect logs from tampering
   - Retain logs for compliance period


### Anti-Cheat Security

1. **Client-Side Enforcement**
   - Fullscreen mode enforcement
   - Tab switching detection
   - Copy-paste blocking
   - Right-click blocking
   - Keyboard shortcut blocking
   - DevTools detection

2. **Server-Side Validation**
   - Validate answer submission timing
   - Detect impossible answer patterns
   - Monitor submission frequency
   - Validate exam duration compliance

3. **Violation Tracking**
   - Log all violations with timestamp
   - Implement warning system
   - Auto-submit on violation threshold
   - Provide violation reports to pengawas

4. **Limitations and Bypass Considerations**
   - Client-side controls can be bypassed by determined users
   - Consider proctoring solutions for high-stakes exams
   - Implement server-side anomaly detection
   - Use multiple detection methods

## Performance Optimization

### Client-Side Optimization

1. **Asset Loading**
   - Minimize HTTP requests
   - Use CDN for libraries (Bootstrap, Chart.js, etc.)
   - Implement lazy loading for images
   - Cache static assets

2. **JavaScript Optimization**
   - Minimize DOM manipulations
   - Use event delegation
   - Debounce/throttle frequent events
   - Avoid memory leaks

3. **Rendering Optimization**
   - Use virtual scrolling for large lists
   - Implement pagination
   - Optimize chart rendering
   - Minimize reflows and repaints

### Server-Side Optimization

1. **Database Query Optimization**
   - Use appropriate indexes
   - Minimize data transfer
   - Implement caching where appropriate
   - Batch operations when possible

2. **Google Apps Script Optimization**
   - Minimize API calls
   - Use batch operations
   - Cache frequently accessed data
   - Optimize loops and iterations

3. **Caching Strategy**
   - Cache static configuration data
   - Cache user session data
   - Implement cache invalidation
   - Use PropertiesService for caching

### Scalability Considerations

1. **Concurrent Users**
   - Design for 100+ concurrent users
   - Implement request queuing if needed
   - Monitor quota usage
   - Plan for quota increases

2. **Data Growth**
   - Plan for 10,000+ soal records
   - Plan for 50,000+ hasil records
   - Implement data archiving strategy
   - Monitor spreadsheet size limits

3. **Google Apps Script Quotas**
   - URL Fetch calls: 20,000/day
   - Script runtime: 6 min/execution
   - Triggers: 20/user/script
   - Properties: 500 KB/property store
   - Monitor and optimize quota usage


## Deployment Strategy

### Initial Deployment

1. **Spreadsheet Setup**
   - Create new Google Spreadsheet
   - Create 5 sheets: users, soal, ujian, hasil, log_aktivitas
   - Add column headers according to schema
   - Set up data validation rules
   - Configure sheet protection

2. **Apps Script Setup**
   - Create new Apps Script project
   - Create 7 .gs files: Code.gs, Auth.gs, Admin.gs, Guru.gs, Pengawas.gs, Siswa.gs, Utils.gs
   - Implement all functions
   - Set script properties (SPREADSHEET_ID)
   - Configure OAuth scopes

3. **HTML Files Setup**
   - Create 6 HTML files: login.html, admin.html, guru.html, pengawas.html, siswa.html, ujian.html
   - Include Bootstrap 5, Chart.js, SweetAlert2, Font Awesome
   - Implement client-side logic
   - Test responsive design

4. **Web App Deployment**
   - Deploy as web app
   - Execute as: Owner
   - Access: Anyone
   - Get deployment URL
   - Test all functionality

### Configuration Management

**Script Properties:**
```javascript
// Set via: File > Project properties > Script properties
SPREADSHEET_ID: "1abc...xyz"
ADMIN_EMAIL: "admin@example.com"
SESSION_EXPIRY_HOURS: "8"
MAX_LOGIN_ATTEMPTS: "5"
PASSING_SCORE_DEFAULT: "60"
```

**Environment-Specific Settings:**
- Development: Use test spreadsheet
- Production: Use production spreadsheet
- Separate script properties for each environment

### Version Control

1. **Code Versioning**
   - Use Google Apps Script version history
   - Create named versions for releases
   - Document changes in version notes

2. **Deployment Versions**
   - Create new deployment for each release
   - Keep previous deployments for rollback
   - Test new version before switching

3. **Database Schema Versioning**
   - Document schema changes
   - Implement migration scripts if needed
   - Backup before schema changes

### Rollback Strategy

1. **Code Rollback**
   - Switch to previous deployment version
   - Update deployment URL if needed
   - Notify users of rollback

2. **Data Rollback**
   - Restore from Google Spreadsheet version history
   - Restore from manual backup
   - Verify data integrity after restore

3. **Rollback Testing**
   - Test rollback procedure in development
   - Document rollback steps
   - Train team on rollback process


### Monitoring and Maintenance

1. **Application Monitoring**
   - Monitor Google Apps Script execution logs
   - Track error rates and types
   - Monitor quota usage
   - Set up alerts for critical errors

2. **Performance Monitoring**
   - Track response times
   - Monitor concurrent user counts
   - Track database query performance
   - Identify bottlenecks

3. **Security Monitoring**
   - Review audit trail regularly
   - Monitor failed login attempts
   - Track violation patterns
   - Investigate suspicious activities

4. **Regular Maintenance**
   - Clean up expired sessions (weekly)
   - Archive old data (monthly)
   - Review and optimize queries (monthly)
   - Update dependencies (quarterly)
   - Security audit (quarterly)

### Backup and Recovery

1. **Automated Backups**
   - Google Spreadsheet auto-saves continuously
   - Version history retained for 30 days
   - Consider additional backup to Google Drive

2. **Manual Backups**
   - Admin can create backup copies
   - Export critical data to Excel
   - Store backups in secure location
   - Test restore procedures

3. **Disaster Recovery**
   - Document recovery procedures
   - Identify critical data and functions
   - Define Recovery Time Objective (RTO): 4 hours
   - Define Recovery Point Objective (RPO): 1 hour
   - Test recovery procedures annually

## Future Enhancements

### Phase 2 Features

1. **Advanced Analytics**
   - Item analysis (difficulty, discrimination)
   - Learning analytics dashboard
   - Predictive performance modeling
   - Comparative analysis across cohorts

2. **Enhanced Anti-Cheat**
   - Webcam proctoring integration
   - AI-based anomaly detection
   - Biometric authentication
   - Screen recording

3. **Question Types**
   - Essay questions with manual grading
   - Fill-in-the-blank questions
   - Matching questions
   - True/False questions
   - Image-based questions

4. **Collaboration Features**
   - Question bank sharing between guru
   - Peer review of questions
   - Collaborative exam creation
   - Question tagging and categorization

### Phase 3 Features

1. **Mobile App**
   - Native Android app
   - Native iOS app
   - Offline exam capability
   - Push notifications

2. **Integration**
   - LMS integration (Moodle, Canvas)
   - Student Information System integration
   - Single Sign-On (SSO)
   - API for third-party integrations

3. **Advanced Reporting**
   - Custom report builder
   - Scheduled report delivery
   - Interactive dashboards
   - Data visualization enhancements

4. **Gamification**
   - Leaderboards
   - Badges and achievements
   - Progress tracking
   - Rewards system


## Appendix

### Technology Stack Details

#### Backend Technologies

**Google Apps Script**
- Version: V8 Runtime
- Language: JavaScript (ES6+)
- Execution: Serverless, event-driven
- Quotas: See Google Apps Script quotas documentation
- Documentation: https://developers.google.com/apps-script

**Google Spreadsheet API**
- Version: v4
- Access: Via SpreadsheetApp service
- Limitations: 10 million cells per spreadsheet
- Documentation: https://developers.google.com/sheets/api

#### Frontend Technologies

**HTML5**
- Semantic markup
- Form validation
- Local storage for caching

**CSS Framework: Bootstrap 5**
- Version: 5.3.x
- CDN: https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/
- Components: Grid, Forms, Buttons, Cards, Modals, Alerts
- Utilities: Spacing, Colors, Display, Flex

**JavaScript Libraries**

1. **Chart.js**
   - Version: 4.x
   - CDN: https://cdn.jsdelivr.net/npm/chart.js
   - Usage: Statistics visualization
   - Chart types: Bar, Line, Pie, Doughnut

2. **SweetAlert2**
   - Version: 11.x
   - CDN: https://cdn.jsdelivr.net/npm/sweetalert2@11
   - Usage: Alerts, confirmations, notifications
   - Features: Customizable, responsive, accessible

3. **Font Awesome**
   - Version: 6.x
   - CDN: https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/
   - Usage: Icons throughout the application
   - Icon set: Solid, Regular, Brands

4. **Google Fonts**
   - Font: Poppins
   - Weights: 300, 400, 500, 600, 700
   - CDN: https://fonts.googleapis.com/css2?family=Poppins

### API Reference

#### google.script.run API

**Client-Side Usage:**
```javascript
// Basic call
google.script.run
  .withSuccessHandler(onSuccess)
  .withFailureHandler(onFailure)
  .serverFunction(param1, param2);

// With user object
google.script.run
  .withSuccessHandler(onSuccess)
  .withFailureHandler(onFailure)
  .withUserObject(userData)
  .serverFunction(param1, param2);
```

**Success Handler:**
```javascript
function onSuccess(result, userObject) {
  // Handle successful response
  console.log('Result:', result);
  console.log('User object:', userObject);
}
```

**Failure Handler:**
```javascript
function onFailure(error, userObject) {
  // Handle error
  console.error('Error:', error.message);
  Swal.fire('Error', error.message, 'error');
}
```

### Database Query Examples

#### Find User by Username
```javascript
function findUserByUsername(username) {
  const sheet = getSheetByName('users');
  const users = getRowsAsObjects(sheet);
  
  return users.find(function(user) {
    return user.username === username;
  });
}
```

#### Get Available Ujian for Siswa
```javascript
function getAvailableUjian(siswaId) {
  const sheet = getSheetByName('ujian');
  const ujianList = getRowsAsObjects(sheet);
  const now = new Date();
  
  return ujianList.filter(function(ujian) {
    const start = new Date(ujian.start_datetime);
    const end = new Date(ujian.end_datetime);
    
    // Check if current time is within exam window
    if (now < start || now > end) {
      return false;
    }
    
    // Check if siswa has already completed this exam
    const hasil = findHasil(siswaId, ujian.id);
    if (hasil && hasil.submit_time) {
      return false;
    }
    
    return true;
  });
}
```

#### Calculate Exam Score
```javascript
function calculateExamScore(siswaId, ujianId, answers) {
  // Get ujian configuration
  const ujianSheet = getSheetByName('ujian');
  const ujian = findRowById(ujianSheet, ujianId);
  const soalIds = ujian.soal_ids.split(',');
  
  // Get soal details
  const soalSheet = getSheetByName('soal');
  let totalScore = 0;
  let totalPossiblePoints = 0;
  
  soalIds.forEach(function(soalId) {
    const soal = findRowById(soalSheet, soalId);
    totalPossiblePoints += soal.points;
    
    if (answers[soalId] === soal.correct_answer) {
      totalScore += soal.points;
    }
  });
  
  const percentage = (totalScore / totalPossiblePoints) * 100;
  const passFailStatus = percentage >= ujian.passing_score_percentage ? 'Pass' : 'Fail';
  
  return {
    totalScore: totalScore,
    percentage: percentage,
    passFailStatus: passFailStatus
  };
}
```


### Glossary of Terms

- **Apps Script**: Google's JavaScript-based platform for extending Google Workspace applications
- **Callback**: Function passed as argument to be executed after asynchronous operation completes
- **CDN**: Content Delivery Network, distributed network of servers for delivering web content
- **CRUD**: Create, Read, Update, Delete - basic database operations
- **CSV**: Comma-Separated Values file format
- **E2E**: End-to-End testing
- **OAuth**: Open Authorization, standard for access delegation
- **PII**: Personally Identifiable Information
- **RBAC**: Role-Based Access Control
- **REST**: Representational State Transfer, architectural style for APIs
- **RTO**: Recovery Time Objective, target time for system recovery
- **RPO**: Recovery Point Objective, maximum acceptable data loss
- **SPA**: Single Page Application
- **SSO**: Single Sign-On
- **UUID**: Universally Unique Identifier
- **XSS**: Cross-Site Scripting attack

### References

1. **Google Apps Script Documentation**
   - https://developers.google.com/apps-script
   - https://developers.google.com/apps-script/guides/html
   - https://developers.google.com/apps-script/guides/services/quotas

2. **Google Spreadsheet API**
   - https://developers.google.com/sheets/api
   - https://developers.google.com/apps-script/reference/spreadsheet

3. **Bootstrap 5 Documentation**
   - https://getbootstrap.com/docs/5.3/

4. **Chart.js Documentation**
   - https://www.chartjs.org/docs/latest/

5. **SweetAlert2 Documentation**
   - https://sweetalert2.github.io/

6. **Font Awesome Documentation**
   - https://fontawesome.com/docs

7. **Security Best Practices**
   - OWASP Top 10: https://owasp.org/www-project-top-ten/
   - Web Security Guidelines: https://www.w3.org/Security/

### Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2024-01-XX | System | Initial design document |

---

**End of Design Document**

