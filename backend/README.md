# MedCore HMS — Backend

Node.js + Express + MongoDB (Mongoose) API with JWT authentication.

## Setup

```bash
cd backend
npm install
cp .env.example .env      # then set MONGO_URI and JWT_SECRET
npm run seed              # sample admin + user logins, demo data if empty
npm run seed:random       # add 40 random patients + ~200 appointments (past/next week)
npm run seed:random -- 100   # ...or any number of patients (max 500)
npm run dev               # starts on http://localhost:5000 with auto-reload
```

`MONGO_URI` can point to a local MongoDB (`mongodb://127.0.0.1:27017/medcore_hms`)
or a free MongoDB Atlas cluster.

The server also serves the `../frontend` folder, so http://localhost:5000 opens the app.

### Sample logins (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Hospital Admin | `admin@medcore.local` | `Admin@123` |
| Receptionist (standard user) | `user@medcore.local` | `User@1234` |

The seed is safe to re-run: it never deletes registered users. It resets the two sample
accounts to the passwords above, and adds demo patients/appointments only if there are no patients yet.

New accounts created on the Register page are stored in the `users` collection
(password hashed with bcrypt). Only a Hospital Admin can delete patients.

## Folder structure

```
backend/
├── server.js              App entry: middleware, routes, static frontend
├── .env.example
└── src/
    ├── config/db.js       MongoDB connection
    ├── models/            User, Patient, Appointment, Counter (MRN sequence)
    ├── controllers/       Request handlers
    ├── routes/            URL → controller mapping
    ├── middleware/        JWT auth (protect / authorize), error handler
    ├── utils/             asyncHandler
    └── seed.js            Demo data
```

## API

All routes except register/login need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | `{ fullName, email, phone, role, password }` → `{ token, user }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/dashboard/stats` | Patient counts, today's appointments, by-department, upcoming |
| GET | `/api/patients` | List. Query: `search`, `department`, `status`, `page`, `limit` |
| POST | `/api/patients` | Create (MRN auto-generated, e.g. `MRN-2026-0001`) |
| GET | `/api/patients/:id` | Get one |
| PUT | `/api/patients/:id` | Update |
| DELETE | `/api/patients/:id` | Delete + their appointments (Hospital Admin only) |
| GET | `/api/appointments` | List. Query: `date` (YYYY-MM-DD), `status`, `doctor`, `patient` |
| POST | `/api/appointments` | `{ patient, doctor, department, date, type?, notes? }` |
| GET | `/api/appointments/:id` | Get one |
| PUT | `/api/appointments/:id` | Update |
| PATCH | `/api/appointments/:id/status` | `{ status }` — Scheduled, Checked-In, In Consult, Completed, Cancelled |
| DELETE | `/api/appointments/:id` | Delete |

Roles: `Hospital Admin`, `Doctor`, `Nurse`, `Receptionist`.
