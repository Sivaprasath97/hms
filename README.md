# MedCore HMS — Hospital Management System

A hospital management web app with login, an admin dashboard, patient records and appointment scheduling.

- **Frontend:** HTML + Tailwind CSS + vanilla JavaScript (`frontend/`)
- **Backend:** Node.js + Express + MongoDB (Mongoose), JWT authentication (`backend/`)

## Pages

| Page | What it does |
|---|---|
| Register | Create an account (stored in the `users` collection, password hashed) |
| Login | Sign in with email + password; "Remember me" keeps you signed in |
| Admin Dashboard | Patient & appointment totals, patients by department, upcoming appointments, recent patients |
| Patients | Search, filter, add, edit, delete (admin only) and export patients to CSV |
| Appointments | Day view, book appointments, open-slot finder, Check In → Start Visit → Complete workflow |

## Getting started

Requirements: [Node.js](https://nodejs.org) 18+ and a MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas)).

```bash
cd backend
npm install
cp .env.example .env        # then set MONGO_URI and JWT_SECRET
npm run seed                # sample logins (+ demo data if the database is empty)
npm run seed:random         # optional: 40 random patients + appointments
npm run db:indexes          # create MongoDB indexes (needed once on production databases)
npm run dev                 # http://localhost:5000
```

### Styling (Tailwind CSS)

Pages use a prebuilt stylesheet, `frontend/css/app.css` (committed). After adding or changing
Tailwind classes in `frontend/screens/*.html` or `frontend/js/*.js`, rebuild it:

```bash
cd frontend
npm install          # first time only
npm run build:css    # or: npm run watch:css while editing
```

Icons come from a Material Symbols subset; when using a new icon, add its name (alphabetically)
to the `icon_names=` list in each page's `<head>`.

Open **http://localhost:5000** — the backend serves the frontend too.

### Sample logins (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Hospital Admin | `admin@medcore.local` | `Admin@123` |
| Receptionist | `user@medcore.local` | `User@1234` |

Change these passwords before using the app anywhere public.

## Project structure

```
frontend/
  index.html            redirects to the login page
  screens/              login, register, admin-dashboard, patient-management, appointment-scheduling
  js/                   api.js (shared), auth.js, dashboard.js, patients.js, appointments.js
  components/, DESIGN.md, tailwind.config.js   design system
backend/
  server.js             Express app (API + serves ../frontend)
  src/models/           User, Patient, Appointment, Counter
  src/controllers/      auth, dashboard, patients, appointments
  src/routes/, src/middleware/, src/config/
  src/seed.js           sample logins + demo data
  src/seedRandom.js     random patients + appointments
```

See [backend/README.md](backend/README.md) for the full API reference.
