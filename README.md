
# Responsive Internship Board

A full-stack internship listing platform built using HTML, CSS, JavaScript, Node.js, Express.js and SQLite.

## Project Overview

Responsive Internship Board is a full-stack web application that allows users to explore internship opportunities, search and filter listings, view internship details, and submit applications through a secure application form.

## EdVyro Task 04 – Production-Ready Capstone

This project represents the production-ready implementation for EdVyro Full Stack Development Task 04.

### Key Deliverables

**1. Frontend and API Integration**
- Fetches internship listings from the backend API.
- Displays loading, error, and retry states.
- Supports internship search and filtering.
- Displays internship details and application status.

**2. Secure Application Form**
- Client-side application validation.
- Server-side application validation.
- Duplicate application protection.
- Handles successful and failed submissions.
- Prevents applications for closed internships.

**3. Backend Security**
- IP-based rate limiting.
- Security response headers.
- Parameterized SQL queries.
- Request body size restriction.
- Structured logging.
- Request ID tracking.

**4. Production Operations**
- Health and readiness endpoints.
- Centralized application logging.
- Request ID tracking.
- Automated security and operational tests.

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

**Development Tools**
- Git
- GitHub
- VS Code
- Node.js built-in test runner

## Project Structure

```text
responsive-internship-board/
│
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
│
└── backend/
    ├── database/
    │   ├── db.js
    │   └── schema.sql
    │
    ├── routes/
    │   └── internships.js
    │
    ├── scripts/
    │   └── smoke-check.mjs
    │
    ├── src/
    │   ├── app.js
    │   ├── app-helpers.js
    │   ├── applications.js
    │   ├── health.js
    │   ├── logger.js
    │   ├── request-id.js
    │   └── security.js
    │
    ├── test/
    │   ├── ops.test.js
    │   ├── security.test.js
    │   └── test-db.js
    │
    ├── .env.example
    ├── package.json
    └── server.js
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Prashantkumar0987/responsive-internship-board.git
```

### 2. Navigate to Backend

```bash
cd responsive-internship-board/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a local `.env` file using `.env.example` as a reference.

### 5. Seed the Database

```bash
npm run seed
```

### 6. Start the Backend Server

```bash
npm start
```

Application URL:

`http://localhost:5000`

## Available Scripts

| Command | Description |
|---|---|
| `npm start` | Start the backend server |
| `npm run dev` | Start development server using Nodemon |
| `npm run seed` | Seed the internship database |
| `npm test` | Run automated tests |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |
| GET | `/api/ready` | Check application readiness |
| GET | `/api/internships` | Retrieve internship listings |
| GET | `/api/internships/:id` | Retrieve an internship by ID |
| POST | `/api/internships/:id/applications` | Submit an internship application |

## Security Implementation

- Client-side and server-side input validation.
- IP-based rate limiting.
- Security response headers.
- Parameterized SQL queries.
- Duplicate application protection.
- Request body size restriction.
- Structured logging.
- Request ID tracking.
- Centralized error handling.

## Automated Testing

Run the test suite from the backend directory:

```bash
npm test
```

Latest verified local test result:

- Total tests: 15
- Passed: 15
- Failed: 0

## Security Checklist

- [x] Frontend and backend API integration
- [x] Client-side validation
- [x] Server-side validation
- [x] Rate limiting
- [x] Security response headers
- [x] Parameterized SQL queries
- [x] Duplicate application protection
- [x] Request body size restriction
- [x] Structured logging
- [x] Request ID tracking
- [x] Health and readiness checks
- [x] Automated testing

## Repository

GitHub: https://github.com/Prashantkumar0987/responsive-internship-board

**Project:** Responsive Internship Board  
**Program:** EdVyro Full Stack Development  
**Task:** 04 – Production-Ready Capstone
