# SmartCity Issue Reporting System (MERN)

This is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) web app I built for the **Frigga Cloud Software Developer Intern** assessment. I originally had an ASP.NET Core 10 MVC version of this idea, so I rebuilt it from scratch using the MERN stack and kept the features simple, practical, and easy to use.

## What Problem Does It Solve?

When something breaks in a city (a pothole, garbage pileup, leaking pipe, broken streetlight, or blocked drain), citizens usually don't have a straightforward place to report it and check if anything is actually being done. This app connects three roles in one place:

- **Citizens** report issues with a photo and GPS location, then track the status.
- **Admins** review incoming reports on a dashboard or map, assign them to a department and worker, and moderate duplicates/invalid posts.
- **Workers** log in to see only their assigned tasks, navigate to the spot on the map, and upload a proof photo after fixing it.

## Main Features

### Citizen
- Register and log in (passwords hashed with `bcryptjs`, session handled with JWT).
- **Dashboard** showing counts for Total, Pending, In Progress, and Resolved reports.
- **Report Issue** form with:
  - Title, description, and category (`Road Damage`, `Garbage Management`, `Water Leakage`, `Street Light`, `Drainage`, `Other`).
  - **Auto-Suggest Category** button that picks a category from keywords in the description.
  - Optional **photo upload** with instant preview.
  - **GPS location capture** (runs automatically on load + a **Locate Me** button).
- **Post-report feedback** page with a 1–5 star rating and optional comment.
- **My Issues** page filtered by status, plus a full **Issue Details** page showing both photos, assigned worker, feedback, and map pin.

### Admin
- **Dashboard** with status KPI cards, recent activity, and quick links to the Global Map and Feedbacks.
- **Manage Issues** table with filters for status, category, and date order (newest/oldest).
- Assign a **Department** and **Worker** right from the table (assigning a worker moves a `Pending` issue to `In Progress` automatically).
- Update issue status, view photo/proof thumbnails, open full details, or delete invalid reports.
- **Global Issue Map** using Leaflet + OpenStreetMap with color-coded pins (orange = Pending, blue = In Progress, green = Resolved).
- **Feedbacks** page showing citizen ratings, comments, and the overall average rating.

### Worker
- **My Tasks** page showing only issues assigned to the logged-in worker's email.
- **Task Details** page with the citizen's description and photo, a **Site Navigation Map** with a **Navigate to Issue** button (opens Google Maps directions), and a **Proof of Work** photo upload.
- After uploading a proof photo, the button updates automatically so the worker can see it's done or pick a new photo to replace it.

## Tech Stack

- **Database:** MongoDB with Mongoose
- **Backend:** Node.js, Express.js, `bcryptjs`, `jsonwebtoken`, `multer`, `cors`, `dotenv`
- **Frontend:** React 18 (Vite), React Router DOM v6, Axios, Bootstrap 5, Bootstrap Icons, Leaflet

## How It's Structured

```text
React (Vite) + Bootstrap + Leaflet  --Axios (JWT)-->  Express REST API  --Mongoose-->  MongoDB
         localhost:5173                                 localhost:5000                (all data +
                                                                                       Base64 images)
```

- `backend/` — `config/db.js`, `models/` (`User`, `Issue`, `Department`, `Worker`, `Feedback`), `controllers/`, `routes/`, `middleware/` (JWT auth, role check, `multer` memory upload, error handler), `seed.js`, `server.js`.
- `frontend/` — `src/api/axios.js`, `src/context/AuthContext.jsx`, `src/components/` (`Navbar`, `LeafletMap`, `ProtectedRoute`, `StatusBadge`, alerts/spinner), and 14 pages under `src/pages/`.

## Database Collections

- **users** — `name`, `email` (unique), `password` (hashed), `role` (`citizen` / `admin` / `worker`), `createdAt`
- **issues** — `title`, `description`, `category`, `user` (ref `User`), `status`, `imagePath`, `resolutionPhotoUrl`, `latitude`, `longitude`, `department` (ref `Department`), `worker` (ref `Worker`), timestamps
- **departments** — `name` (unique)
- **workers** — `name`, `email`, `department` (ref `Department`)
- **feedbacks** — `issue` (unique ref `Issue`), `rating` (1–5), `comment`, `createdAt`

Uploaded photos are stored directly in MongoDB as Base64 data URIs (`data:image/...;base64,...`) with a **2 MB limit** per file so documents stay safely under MongoDB's 16 MB limit and no local upload folder is needed.

## API Endpoints

**Auth (`/api/auth`)**
- `POST /register` — Register a citizen (always forces `citizen` role)
- `POST /login` — Log in (citizen, worker, or admin)
- `GET /me` — Get current logged-in user

**Issues (`/api/issues`)**
- `POST /auto-suggest` — Suggest category from description keywords
- `POST /` — Create an issue (supports `multipart/form-data` with optional `image`, `latitude`, `longitude`)
- `GET /` — Own issues for citizens; all issues for admins (filters: `status`, `category`, `dateSort`)
- `GET /:id` — Single issue + feedback (owner, assigned worker, or admin)
- `POST /:id/feedback` — Submit 1–5 star feedback
- `PATCH /:id/status` — Update status *(admin only)*
- `PATCH /:id/assign` — Assign department & worker *(admin only)*
- `DELETE /:id` — Delete issue and linked feedback *(admin only)*

**Admin (`/api/admin`, admin only)**
- `GET /meta` — List departments and workers
- `GET /feedbacks` — List all citizen feedback

**Worker (`/api/worker`, worker only)**
- `GET /issues` — Issues assigned to the logged-in worker
- `GET /issues/:id` — Assigned task details
- `POST /issues/:id/photo` — Upload proof-of-work photo (`photo` field)

**Health**
- `GET /api/health` — Quick check that the server is up

## Running Locally

You'll need **Node.js** (v18+ recommended; I tested on v24) and **MongoDB** (local MongoDB Community Server or a free MongoDB Atlas cluster).

### 1. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill in your MongoDB connection string and JWT secret:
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
Seed the default accounts, 3 departments, and 5 workers:
```bash
npm run seed
```
Start the backend (`http://localhost:5000`):
```bash
npm run dev
```

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
```
Copy `.env.example` to `.env` (`VITE_API_URL=http://localhost:5000/api`) and start React (`http://localhost:5173`):
```bash
npm run dev
```

*(On Windows PowerShell, if `npm` scripts are blocked by execution policy, run `npm.cmd` instead.)*

## Default Test Logins (after running `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@smartcity.com` | `Admin@123` |
| Worker | `worker@smartcity.com` | `Worker@123` |
| Citizen | Register any account on `/register` | — |

## Testing & Known Limitations

What I tested against a live MongoDB instance:
- Citizen registration (confirming it forces the `citizen` role and hides passwords), login, and `/api/auth/me`.
- Admin and Worker logins.
- Issue creation with GPS coordinates and Base64 photo uploads stored directly in MongoDB.
- Citizen data isolation (citizens only see their own reports and get `403` on someone else's issue ID).
- Admin viewing all issues, filtering, sorting, assigning department/worker (auto `Pending` → `In Progress`), updating status, and deleting issues.
- Post-report feedback submission and admin feedback listing.
- Worker portal listing assigned tasks and uploading proof-of-work photos directly into MongoDB.
- Auth/validation errors (`401` with no token, `403` for unauthorized role access, `400` on invalid input/ObjectId, `409` on duplicate email).
- Frontend production build (`npm run build`) with zero errors.

Known limitations:
- Images are capped at **2 MB** because they're stored as Base64 data URIs inside MongoDB documents. For a bigger production app, I'd move them to Cloudinary or S3 (or GridFS).
- Category auto-suggest uses simple keyword matching rather than an ML model.
- Locally on my machine I tested with `mongodb-memory-server` since MongoDB Community Server wasn't installed; use MongoDB Atlas or local MongoDB in `backend/.env` for permanent storage.

## Screenshots

### Citizen Dashboard
![Citizen Dashboard](screenshots/citizen-dashboard.png)

### Report Issue (Auto-Suggest, Photo Upload & GPS)
![Report Issue](screenshots/report-issue.png)

### My Reported Issues
![My Reported Issues](screenshots/my-issues.png)

### Admin – Manage Issues (Department & Worker Assignment)
![Admin Manage Issues](screenshots/manage-issues.png)

### Issue Details (Photos & Map)
![Issue Details](screenshots/issue-details.png)

### Admin – Global Issue Map
![Global Issue Map](screenshots/global-map.png)

### Worker – Task Details & Site Navigation Map
![Worker Task Details and Site Navigation Map](screenshots/worker-task.jpg)
