# Responsive Internship Board

A full-stack internship listing platform built using HTML, CSS, JavaScript, Node.js, Express.js and SQLite.

## Project Overview

The Responsive Internship Board allows users to explore internship opportunities, search internship listings and submit applications through an application form.

## EdVyro Task 04 – Secure Application Integration

This repository contains the integrated implementation for EdVyro Full Stack Development Task 04.

### Task 04 Implementation

The existing internship board frontend is integrated with a Node.js and Express.js backend API.

**Implemented Deliverables:**

1. **Frontend and API Integration**
   - Fetches internship listings from the backend API.
   - Displays loading and error states.
   - Supports internship search and filtering.

2. **Secure Application Form**
   - Client-side application validation.
   - Server-side application validation.
   - Duplicate application protection.

3. **Backend Security**
   - IP-based rate limiting.
   - Security response headers.
   - Parameterized SQL queries.
   - Request body size restriction.

4. **Automated Testing**
   - Application validation tests.
   - Security header tests.
   - Rate-limiting tests.
   - SQL injection protection tests.
   - Application submission tests.

### Task 04 Deliverable Locations

| Deliverable | Location |
|---|---|
| Integrated frontend | `backend/public/` |
| API routes | `backend/routes/` |
| Application handling | `backend/src/applications.js` |
| Security implementation | `backend/src/security.js` |
| Shared validation | `backend/shared/` |
| Automated tests | `backend/test/` |

### Test Report

Run the tests using:

```bash
npm test
```

Latest recorded result:

- Total tests: 10
- Passed: 10
- Failed: 0

### Security Checklist

- [x] Client-side validation
- [x] Server-side validation
- [x] Rate limiting
- [x] Security headers
- [x] Parameterized SQL queries
- [x] Duplicate application protection
- [x] Automated tests

### Features

- Responsive internship listing interface.
- Internship data loaded from the backend API.
- Search and filtering functionality.
- Application form with client-side and server-side validation.
- Duplicate application handling.
- Rate limiting to protect application endpoints.
- Security headers for HTTP responses.
- Parameterized SQL queries to reduce SQL injection risks.
- Loading and error handling for API requests.

## Technology Stack

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- SQLite
- better-sqlite3

**Testing**
- Node.js built-in test runner

## Project Structure

```text
responsive-internship-board/
│
├── .gitignore
├── README.md
│
└── backend/
    ├── database/
    │   ├── db.js
    │   └── schema.sql
    │
    ├── public/
    │   ├── index.html
    │   ├── board.js
    │   ├── fetch-json.js
    │   ├── styles.css
    │   └── validate-application.js
    │
    ├── routes/
    │   └── internships.js
    │
    ├── shared/
    │   └── validate-application.js
    │
    ├── src/
    │   ├── app.js
    │   ├── app-helpers.js
    │   ├── applications.js
    │   └── security.js
    │
    ├── test/
    │   ├── security.test.js
    │   └── test-db.js
    │
    ├── package.json
    ├── server.js
    └── seed.js
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Prashantkumar0987/responsive-internship-board.git
```

### 2. Navigate to the backend folder

```bash
cd responsive-internship-board/backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Seed the internship database

```bash
npm run seed
```

### 5. Start the server

```bash
npm start
```

The application runs at:

```text
http://localhost:5000
```

Open this address in your browser to access the internship board.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API and database status |
| GET | `/api/internships` | Retrieve internship listings |
| GET | `/api/internships/:id` | Retrieve an internship by ID |
| POST | `/api/internships` | Create an internship |
| PUT | `/api/internships/:id` | Update an internship |
| DELETE | `/api/internships/:id` | Delete an internship |
| POST | `/api/applications` | Submit an internship application |

## Security Implementation

- **Rate Limiting:** Restricts repeated requests from the same client IP.
- **Security Headers:** Includes Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy.
- **Input Validation:** Validates application information on both frontend and backend.
- **Parameterized Queries:** Uses prepared SQL statements.
- **Request Size Limit:** JSON request body is limited to 20 KB.
- **Duplicate Protection:** Prevents duplicate applications.
- **Error Handling:** Returns structured error responses.

## Testing

Run the backend test suite:

```bash
npm test
```

### Latest Test Result

- Total tests: 10
- Passed: 10
- Failed: 0

All 10 tests passed in the latest recorded test run.

## Security Checklist

- [x] Server-side input validation
- [x] Client-side application validation
- [x] Rate limiting
- [x] Security response headers
- [x] Parameterized SQL queries
- [x] Duplicate application protection
- [x] Request body size restriction
- [x] Automated security and application tests

## Repository

GitHub: https://github.com/Prashantkumar0987/responsive-internship-board

---

**Project:** Responsive Internship Board  
**Task:** EdVyro Full Stack Development task-4
