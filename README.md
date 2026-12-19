# SmartCity Issue Reporting System (MERN)

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) civic issue reporting platform built for the **Frigga Cloud Software Developer Internship** technical assessment. Inspired by my earlier ASP.NET Core 10 MVC project, this version is rebuilt end-to-end with Node.js, Express, MongoDB/Mongoose, React (Vite), Bootstrap 5, and Leaflet maps.

---

## Problem Solved

Citizens often lack a simple, transparent way to report civic infrastructure problems (potholes, garbage buildup, water leaks, broken streetlights, drainage issues) and track whether authorities actually resolve them. Municipal administrators need a centralized dashboard to triage, map, assign, and moderate reports, while field workers need a focused view to navigate to the issue site and upload proof of completed work.

---

## Features & Functionality

### Citizen Role
- Register a new account (`bcryptjs` password hashing + JWT authentication) and log in.
- **Citizen Dashboard** with personal KPI summary counts (`Total Reported`, `Pending`, `In Progress`, `Resolved`) and recent submissions.
- **Report Issue** with:
  - Title, description, and category (`Road Damage`, `Garbage Management`, `Water Leakage`, `Street Light`, `Drainage`, `Other`).
  - **Auto-Suggest Category** button using keyword matching (`POST /api/issues/auto-suggest`).
  - **Optional Photo Upload** (`multer` image validation + live preview).
  - **GPS Location Capture** (auto-capture on load + **Locate Me** button).
- **Post-Report Feedback** (`/report-success/:id`) with an interactive 1–5 star rating and optional comment.
- **My Issues** gallery (strictly scoped to the logged-in citizen's own reports) with status filter and photo thumbnails.
- **Issue Details** page (`/issues/:id`) with description, citizen photo, worker resolution proof photo, department/worker metadata, feedback display, and embedded Leaflet map.

### Admin Role
- **Admin Dashboard** with Total, Pending, In Progress, and Resolved KPI cards, recent activity table, and quick links to **Global Map** and **User Feedback**.
- **Manage Issues** table with:
  - Status, category, and date sort (`Newest First` / `Oldest First`) filters.
  - **Department & Worker Assignment** dropdowns (assigning a worker automatically transitions `Pending` → `In Progress`).
  - Status update dropdown (`Pending`, `In Progress`, `Resolved`).
  - Thumbnails for citizen photos and worker resolution proof photos.
  - View details/map link and delete action for invalid or duplicate reports.
- **Global Issue Map** (`/admin/map`) showing color-coded Leaflet pins (`orange` = Pending, `blue` = In Progress, `green` = Resolved) with popups linking to details.
- **Citizen Feedbacks** (`/admin/feedbacks`) displaying all submitted star ratings, comments, average rating, and linked issues.

### Worker Role
- **My Tasks** portal (`/worker`) showing only issues assigned to the logged-in worker (matched by email).
- **Task Details** (`/worker/issues/:id`) with:
  - Citizen issue photo and description.
  - **Site Navigation Map** (Leaflet) with a **Navigate to Issue** button in both the pin popup and section header that opens Google Maps directions.
  - **Upload Resolution Proof Photo** form that dynamically updates the button state (`Upload Proof of Work` → `Proof Uploaded (Select a new photo to replace)` → `Update Proof of Work`).

### Security & API Quality
- Protected routes on both backend (`protect` / `authorize(...roles)`) and frontend (`ProtectedRoute`).
- Public registration always enforces `role: 'citizen'` to prevent privilege escalation.
- Citizens cannot access admin/worker endpoints (`403`) or other citizens' issues (`403`).
- `multer` restricts uploads to image MIME types (2 MB max) and stores photos directly in **MongoDB** as Base64 data URIs (no local disk files).
- Input validation, proper HTTP status codes, and centralized Express error handling.

---

## Technologies Used

- **Database**: MongoDB with Mongoose
- **Backend**: Node.js, Express.js, `bcryptjs`, `jsonwebtoken`, `multer`, `cors`, `dotenv`
- **Frontend**: React 18 (Vite), React Router DOM v6, Axios, Bootstrap 5, Bootstrap Icons, Leaflet (OpenStreetMap)

---

## Application Architecture

```text
React Frontend (Vite + Bootstrap 5 + Leaflet)  --Axios + JWT-->  Express.js REST API  --Mongoose-->  MongoDB
               localhost:5173                                       localhost:5000                  Users, Issues,
                                                                   /uploads (multer)                Departments,
                                                                                                    Workers, Feedback
```

### Folder Structure

```text
D:\City\SmartCity-MERN
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── issueController.js
│   │   └── workerController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Department.js
│   │   ├── Feedback.js
│   │   ├── Issue.js
│   │   ├── User.js
│   │   └── Worker.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── issueRoutes.js
│   │   └── workerRoutes.js
│   ├── seed.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── assets/hero_smart_city.png
│   │   ├── components/
│   │   │   ├── AlertMessage.jsx
│   │   │   ├── LeafletMap.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── AdminFeedbacksPage.jsx
│   │   │   ├── CitizenDashboardPage.jsx
│   │   │   ├── GlobalMapPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── IssueDetailsPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── ManageIssuesPage.jsx
│   │   │   ├── MyIssuesPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── ReportIssuePage.jsx
│   │   │   ├── ReportSuccessPage.jsx
│   │   │   ├── WorkerTaskDetailsPage.jsx
│   │   │   └── WorkerTasksPage.jsx
│   │   ├── utils/media.js
│   │   ├── App.jsx
│   │   ├── constants.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── screenshots/
└── README.md
```

---

## MongoDB Collections

| Collection | Key Fields |
| :--- | :--- |
| `users` | `name`, `email` (unique), `password` (bcrypt hashed), `role` (`citizen` / `admin` / `worker`), `createdAt` |
| `issues` | `title`, `description`, `category`, `user` (ref `User`), `status`, `imagePath`, `resolutionPhotoUrl`, `latitude`, `longitude`, `department` (ref `Department`), `worker` (ref `Worker`), `createdAt`, `updatedAt` |
| `departments` | `name` (unique) |
| `workers` | `name`, `email`, `department` (ref `Department`) |
| `feedbacks` | `issue` (unique ref `Issue`), `rating` (1–5), `comment`, `createdAt` |

---

## REST API Endpoints

### Auth (`/api/auth`)
- `POST /api/auth/register` – Register citizen account (public)
- `POST /api/auth/login` – Log in as citizen, worker, or admin (public)
- `GET /api/auth/me` – Current authenticated user profile

### Issues (`/api/issues`)
- `POST /api/issues/auto-suggest` – Suggest category from description keywords
- `POST /api/issues` – Create issue (supports `multipart/form-data` with optional `image`, `latitude`, `longitude`)
- `GET /api/issues` – Own issues for citizens; all issues for admins (`?status=`, `?category=`, `?dateSort=newest|oldest`)
- `GET /api/issues/:id` – Single issue + feedback (owner, assigned worker, or admin)
- `POST /api/issues/:id/feedback` – Submit 1–5 star feedback (owner or admin)
- `PATCH /api/issues/:id/status` – Update status (admin only)
- `PATCH /api/issues/:id/assign` – Assign department & worker (admin only; auto-transitions `Pending` → `In Progress`)
- `DELETE /api/issues/:id` – Delete issue and linked feedback (admin only)

### Admin (`/api/admin`, admin only)
- `GET /api/admin/meta` – List seeded departments and workers
- `GET /api/admin/feedbacks` – List all citizen feedback entries

### Worker (`/api/worker`, worker only)
- `GET /api/worker/issues` – Issues assigned to logged-in worker
- `GET /api/worker/issues/:id` – Single assigned task details
- `POST /api/worker/issues/:id/photo` – Upload resolution proof photo (`multipart/form-data`, field `photo`)

### Health
- `GET /api/health` – API health check

---

## Setup & Installation Instructions

### Prerequisites
- Node.js (v18+ recommended; tested on v24.22.1)
- MongoDB (local MongoDB Community Server or a MongoDB Atlas connection string)

### 1. Backend Setup
```powershell
cd backend
npm.cmd install
```

Copy `.env.example` to `.env` and configure your MongoDB URI and JWT secret:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smartcity_mern
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=City Administrator
ADMIN_EMAIL=admin@smartcity.com
ADMIN_PASSWORD=Admin@123
```

Seed the default Admin user, Worker login, 3 Departments, and 5 Workers:
```powershell
npm.cmd run seed
```

Start the backend server:
```powershell
npm.cmd run dev
```

### 2. Frontend Setup
```powershell
cd frontend
npm.cmd install
```

Copy `.env.example` to `.env` (`VITE_API_URL=http://localhost:5000/api`) and run:
```powershell
npm.cmd run dev
```

Open **http://localhost:5173** in your browser.

> **Windows PowerShell Note**: If `npm` is blocked by execution policy (`npm.ps1`), use `npm.cmd`.

---

## Default Seeded Credentials

| Role | Email | Password | Home Route |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@smartcity.com` | `Admin@123` | `/admin/dashboard` |
| **Worker** | `worker@smartcity.com` | `Worker@123` | `/worker` |
| **Citizen** | *Register any account via `/register`* | — | `/dashboard` |

---

## Testing Summary

Tested end-to-end against a live MongoDB instance (`127.0.0.1/smartcity_mern`):
- Citizen registration (forces `citizen` role, hides password), login, and `/api/auth/me`.
- Admin login and Worker login.
- Issue creation with optional GPS coordinates and `Pending` default.
- Citizen data isolation (`GET /api/issues` scoped to owner; `403` when accessing another citizen's issue).
- Admin viewing all issues, filtering, sorting, assigning department/worker (auto `Pending` → `In Progress`), updating status, and deleting issues.
- Post-report feedback submission and Admin Feedbacks view.
- Worker portal listing assigned tasks and viewing task details.
- Unauthorized access rejection (`401` without token, `403` for citizen on admin endpoints).
- Validation & error handling (`400` invalid category/status/ObjectId, `409` duplicate email).
- Frontend production build (`npm.cmd run build`) passes with zero errors.

---

## Known Limitations

- **MongoDB Image Storage Limit**: Uploaded citizen photos and worker resolution photos are stored directly in MongoDB as Base64 data URIs (2 MB upload limit per image so documents stay well under MongoDB's 16 MB limit). For large production media libraries, cloud object storage (e.g., S3/Cloudinary) or GridFS would be preferred.
- **Keyword Auto-Suggest**: Category auto-suggest uses deterministic keyword matching rather than an external ML model.
- **Local Testing DB**: During local development without a system MongoDB service, testing used an isolated `mongodb-memory-server` instance (ephemeral in-memory data). Point `MONGODB_URI` in `backend/.env` to MongoDB Atlas or local MongoDB Community Server for persistent storage.

---

## Screenshots / Demonstration

### Citizen Dashboard
![Citizen Dashboard](screenshots/citizen-dashboard.png)

### Report Issue (Auto-Suggest Category, Photo Upload & GPS)
![Report Issue](screenshots/report-issue.png)

### My Reported Issues
![My Reported Issues](screenshots/my-issues.png)

### Admin – Manage Reported Issues (Department & Worker Assignment)
![Admin Manage Issues](screenshots/manage-issues.png)

### Issue Details (Citizen Photo, Worker Resolution Proof & Map)
![Issue Details](screenshots/issue-details.png)

### Admin – Global Issue Map
![Global Issue Map](screenshots/global-map.png)

### Worker – Task Details & Site Navigation Map
![Worker Task Details and Site Navigation Map](screenshots/worker-task.jpg)

---

## AI Development Experience (Code0)

*(Document 3–5 specific development activities where you used the Code0 VS Code extension `frigga.code0`, how it helped, what you independently verified, and the final outcome.)*
