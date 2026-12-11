# Hostel Room Allocation and Complaints

The project is split into an Express/Mongoose backend (`backend/`, MVC) and a React/TypeScript/Tailwind frontend (`frontend/`, feature folders for auth, profile, student, and warden). It includes the shared User, Room, Allocation, and Complaint models, sample seed data, student room applications, warden decisions, and student room vacating.

## Requirements

- Node.js 18 or newer and npm
- MongoDB Community Server running locally, or a MongoDB Atlas URI
- MongoDB must run as a **replica set** to support safe allocation approval transactions. For a local single-node development instance, start MongoDB with replica-set mode and initialize the set once:

```powershell
mongod --replSet rs0 --dbpath C:\data\db
```

In another terminal:

```powershell
mongosh --eval "rs.initiate()"
```

Then set `MONGODB_URI=mongodb://127.0.0.1:27017/hostel_allocation?replicaSet=rs0` in `.env`.

## Setup

From the project root in VS Code:

```powershell
npm run setup:env
npm install
npm run install:all
npm run seed
npm run dev
```

The setup command creates `.env` with a random JWT secret and does not print it. The API is at `http://localhost:5000`; the web app is at `http://localhost:5173`. The frontend calls the API through Vite's `/api` proxy.

Signup and login are real account endpoints. A student registers with name, email, student ID, and a password of at least 8 characters. The password is stored as a bcrypt hash. Login returns a JWT that expires after 30 minutes (`JWT_EXPIRES_IN=30m`). Warden accounts are created only by the seed script. Students can view and update their own name and phone; a phone number must be 11 digits starting with `01`. Warden routes reject student tokens. `JWT_SECRET` and `SEED_PASSWORD` stay in `.env`.

## Seed accounts

The seed script creates:

- Warden: `warden@hostel.test`
- Students: `student1@hostel.test`, `student2@hostel.test`, `student3@hostel.test`

The initial password is read from `SEED_PASSWORD` (defaults to `ChangeMe123!`). Use that password with the seeded emails. Public signup always creates a student and cannot create a warden.

The seed also creates three rooms, one active allocation, one pending allocation request, and one sample complaint. Re-running the seed clears these four collections and recreates the sample records.

## F5 and F6 workflow

1. Register a student, or sign in with a seeded student email and the seed password.
2. Select an available room and apply. The student's pending request appears under My requests.
3. Sign in as the warden to review pending requests and approve or reject.
4. Sign in as the allocated student to see the active room and select Vacate room.
5. The allocation remains in history as completed, room occupancy is decremented, and the student can apply again.

Approvals use a MongoDB transaction and a conditional room occupancy increment, so competing approvals cannot exceed capacity. A standalone MongoDB instance cannot satisfy these transaction guarantees; configure a replica set before attempting approvals.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/profile`
- `PATCH /api/profile`
- `GET /api/warden/overview` (warden only)
- `GET /api/rooms/available`
- `POST /api/allocations/apply` (student)
- `GET /api/allocations/my-requests` (student)
- `GET /api/allocations/my-active` (student)
- `GET /api/allocations/my-history` (student)
- `POST /api/allocations/vacate` (student)
- `GET /api/allocations/pending` (warden)
- `PATCH /api/allocations/:id/approve` (warden)
- `PATCH /api/allocations/:id/reject` (warden)
- `GET /api/health`

## Tests

`npm test` runs backend syntax checks and the backend unit tests. Database-backed workflows require a configured MongoDB replica set; they can be exercised through the UI or API after seeding.
