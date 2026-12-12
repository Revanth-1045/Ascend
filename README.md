# HireTrack — Full Stack Placement Management System

HireTrack is a production-ready MERN stack (MongoDB, Express.js, React, Node.js) campus recruitment and placement management platform connecting **Students**, **Recruiters**, and **Placement Administrators**.

---

## Key Features

### Authentication & Security
- Role-based registration and login (`student`, `recruiter`, `admin`)
- Recruiter approval workflow governed by Placement Administrators
- Password hashing with `bcryptjs` (12 salt rounds)
- JWT Access Token + Refresh Token rotation stored in HTTP-only cookies (plus Bearer header support)
- Password change, forgot password, and reset password workflow
- Express-validator input validation, Helmet security headers, CORS allowlist, and rate limiting on authentication endpoints

### Student Module
- Academic & technical profile management (CGPA, degree, branch, graduation year, skills, LinkedIn, GitHub)
- Resume upload (PDF, DOC, DOCX up to 5 MB) via Multer + Cloudinary (with local disk fallback in development)
- Job discovery with search, location, skills, minimum CGPA, job type, sorting, and pagination
- Automatic eligibility breakdown on both frontend and backend (CGPA, required skills, graduation year, eligible branches)
- Duplicate application prevention enforced by MongoDB compound unique index + API validation
- Real-time application status tracking, interview schedule view, and in-app notifications

### Recruiter Module
- Company profile & logo management
- Create, edit, close/reopen, and delete job postings
- View applicants scoped strictly to the recruiter's own jobs
- Filter candidates by CGPA, technical skills, job posting, and status
- Inspect candidate profiles, download resumes, update application status (triggering in-app & email notifications), and schedule interviews

### Admin Module
- Approve or reject pending recruiter accounts
- Manage and block/activate student and recruiter accounts
- Oversee and moderate all job postings and applications across the platform
- Interactive Recharts analytics powered by MongoDB aggregation pipelines (monthly application velocity, branch-wise placement rates, overall placement success percentage, and live activity logs)

---

## Project Structure

```text
HIre_Track/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/      # Shared UI components (StatCard, StatusBadge, Pagination, etc.)
│   │   ├── context/         # AuthContext for global auth & notification state
│   │   ├── layouts/         # PublicLayout & role-aware DashboardLayout
│   │   ├── pages/
│   │   │   ├── admin/       # AdminDashboard, ManageStudents, ManageRecruiters, Jobs, Apps, Analytics
│   │   │   ├── auth/        # Login, Register, ForgotPassword, ResetPassword
│   │   │   ├── recruiter/   # RecruiterDashboard, Company, Jobs, Applicants, Interviews
│   │   │   └── student/     # StudentDashboard, BrowseJobs, JobDetails, Applications, Profile
│   │   ├── services/        # Axios instance with automatic refresh-token interceptor
│   │   ├── utils/           # Formatters and status styling maps
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
└── server/                  # Node.js + Express + Mongoose backend
    ├── config/              # MongoDB & Cloudinary setup
    ├── controllers/         # Business logic for auth, students, recruiters, admin, jobs, etc.
    ├── middleware/          # Auth, RBAC, Multer upload, validation, rate limiting, error handling
    ├── models/              # Mongoose schemas & indexes
    ├── routes/              # REST API route definitions
    ├── services/            # Upload, Email (Nodemailer), Notification, ActivityLog services
    ├── tests/               # Node test runner + Supertest integration tests
    ├── utils/               # ApiError, asyncHandler, JWT helpers, eligibility engine, seed script
    ├── validators/          # express-validator schemas
    ├── app.js
    ├── server.js
    ├── .env.example
    └── package.json
```

---

## Database Schema Documentation

1. **User**: `name`, `email` (unique), `password` (hashed), `role` (`student` | `recruiter` | `admin`), `phone`, `college`, `degree`, `branch`, `graduationYear`, `cgpa`, `skills[]`, `linkedin`, `github`, `bio`, `resume { url, publicId, originalName, uploadedAt }`, `accountStatus` (`active` | `pending` | `rejected` | `blocked`), `refreshToken`, `resetPasswordToken`, `resetPasswordExpire`, timestamps.
2. **Company**: `name`, `logo { url, publicId }`, `description`, `website`, `industry`, `location`, `recruiter` (ref `User`, unique), timestamps.
3. **Job**: `title`, `description`, `company` (ref `Company`), `recruiter` (ref `User`), `requiredSkills[]`, `minimumCGPA`, `eligibleBranches[]`, `graduationYear`, `location`, `jobType`, `salary`, `deadline`, `openings`, `status` (`active` | `closed`), timestamps.
4. **Application**: `student` (ref `User`), `job` (ref `Job`), `resume { url, originalName }`, `coverLetter`, `status` (`Applied` | `Under Review` | `Shortlisted` | `Interview Scheduled` | `Selected` | `Rejected`), `statusHistory[]`, `appliedAt`, timestamps. Compound unique index `{ student: 1, job: 1 }`.
5. **Interview**: `application` (ref `Application`), `job` (ref `Job`), `student` (ref `User`), `scheduledBy` (ref `User`), `date`, `durationMinutes`, `mode`, `meetingLink`, `location`, `notes`, `status`, timestamps.
6. **Notification**: `recipient` (ref `User`), `title`, `message`, `type`, `link`, `read`, timestamps.
7. **ActivityLog**: `actor` (ref `User`), `action`, `entityType`, `entityId`, `description`, timestamps.

---

## REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register student or recruiter |
| POST | `/api/auth/login` | Public | Login & issue access/refresh tokens |
| POST | `/api/auth/logout` | Public | Clear auth cookies & invalidate refresh token |
| POST | `/api/auth/refresh` | Public | Rotate tokens using refresh cookie/token |
| GET | `/api/auth/me` | Protected | Get authenticated user (& company) |
| PUT | `/api/auth/profile` | Protected | Update basic profile info |
| PUT | `/api/auth/change-password` | Protected | Change password |
| POST | `/api/auth/forgot-password` | Public | Request password reset token |
| POST | `/api/auth/reset-password/:token` | Public | Reset password with token |

### Students (`/api/students`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/students/profile` | Student | Get student profile |
| PUT | `/api/students/profile` | Student | Update academic & skill profile |
| POST | `/api/students/resume` | Student | Upload resume (PDF/DOC/DOCX, max 5 MB) |
| GET | `/api/students/dashboard` | Student | Get aggregated student stats & recent jobs |

### Jobs (`/api/jobs`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/jobs` | Public / Optional Auth | Search, filter, sort & paginate jobs (includes eligibility for students) |
| GET | `/api/jobs/:id` | Public / Optional Auth | Get job details & eligibility breakdown |
| POST | `/api/jobs` | Recruiter | Create job posting |
| PUT | `/api/jobs/:id` | Recruiter Owner / Admin | Update job posting |
| DELETE | `/api/jobs/:id` | Recruiter Owner / Admin | Delete job & associated records |

### Applications (`/api/applications`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/applications/:jobId` | Student | Apply to job (enforces backend eligibility & duplicate check) |
| GET | `/api/applications/my` | Student | List student's applications |
| GET | `/api/applications/job/:jobId` | Recruiter Owner / Admin | Filter applicants for a job |
| PATCH | `/api/applications/:id/status` | Recruiter Owner / Admin | Update status & notify student |

### Recruiters (`/api/recruiters`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/recruiters/dashboard` | Recruiter | Recruiter pipeline stats & charts |
| GET | `/api/recruiters/jobs` | Recruiter | List recruiter's jobs with applicant counts |
| GET | `/api/recruiters/applicants` | Recruiter | Filter all applicants across recruiter's jobs |
| GET | `/api/recruiters/applicants/:applicationId` | Recruiter | Detailed candidate profile & history |
| GET/PUT | `/api/recruiters/company` | Recruiter | Get or update company profile |
| POST | `/api/recruiters/company/logo` | Recruiter | Upload company logo |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/admin/dashboard` | Admin | Aggregation analytics, monthly & branch stats |
| GET | `/api/admin/users` | Admin | List/search students & recruiters |
| PATCH | `/api/admin/users/:id/status` | Admin | Approve, reject, block, or activate user |
| GET | `/api/admin/jobs` | Admin | List all jobs across platform |
| GET | `/api/admin/applications` | Admin | List all applications across platform |

### Notifications & Interviews
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
- `POST /api/interviews`, `GET /api/interviews`, `PUT /api/interviews/:id`

---

## Local Setup Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB (local instance or MongoDB Atlas connection string)
- Cloudinary account (optional for production cloud uploads; local `server/uploads/` is used automatically if omitted)

### 1. Backend Setup
```bash
cd server
cp .env.example .env
# Edit .env with your MONGO_URI, JWT secrets, and optional Cloudinary/SMTP keys
npm install
npm run seed
npm run dev
```

### 2. Frontend Setup
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

### 3. Demo Credentials (Created by `npm run seed`)
| Role | Email | Password |
| --- | --- | --- |
| Student | `student@hiretrack.io` | `Password@123` |
| Recruiter | `recruiter@apexcloud.io` | `Password@123` |
| Admin | `admin@hiretrack.io` | `Password@123` |
| Pending Recruiter | `hr@quantumedge.ai` | `Password@123` |

### 4. Automated Backend Tests
```bash
cd server
npm test
```

---

## Deployment Guide

### Database (MongoDB Atlas)
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` or Render outbound IPs).
3. Copy the SRV connection string into `MONGO_URI`.

### File Storage (Cloudinary)
1. Create a Cloudinary account and obtain `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
2. Add them to your backend environment variables.

### Backend (Render / Railway)
1. Create a new Web Service pointing to the `server` root directory.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `CLIENT_URL` (your Vercel URL), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and Cloudinary/SMTP credentials.

### Frontend (Vercel)
1. Import the repository on Vercel and set the Root Directory to `client`.
2. Framework Preset: **Vite** (`npm run build`, output `dist`).
3. Add environment variables:
   - `VITE_API_URL=https://your-backend-url.onrender.com/api`
   - `VITE_SERVER_ORIGIN=https://your-backend-url.onrender.com`
