# Hostel Room Allocation and Complaints

The project is split into an Express/Mongoose backend (`backend/`) and a React/Vite frontend (`frontend/`). It includes the shared User, Room, Allocation, and Complaint models, sample seed data, student room applications, warden decisions, and student room vacating.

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

`DEVELOPMENT_AUTH_ENABLED=true` turns on a development-only login selector for seeded users. It issues a normal signed JWT, and the backend still authenticates and authorizes every protected endpoint. Disable the stub and set real credentials before production. Never use the example JWT secret or seed password outside local development.

## Seed accounts

The seed script creates:

- Warden: `warden@hostel.test`
- Students: `student1@hostel.test`, `student2@hostel.test`, `student3@hostel.test`

The initial password is read from `SEED_PASSWORD` (defaults to `ChangeMe123!`). The development-only login selector does not request a password. Do not enable it outside development.

The seed also creates three rooms, one active allocation, one pending allocation request, and one sample complaint. Re-running the seed clears these four collections and recreates the sample records.

## F5 and F6 workflow

1. Sign in as a student using the development login selector.
2. Select an available room and apply. The student's pending request appears under My requests.
3. Sign in as the warden to review pending requests and approve or reject.
4. Sign in as the allocated student to see the active room and select Vacate room.
5. The allocation remains in history as completed, room occupancy is decremented, and the student can apply again.

Approvals use a MongoDB transaction and a conditional room occupancy increment, so competing approvals cannot exceed capacity. A standalone MongoDB instance cannot satisfy these transaction guarantees; configure a replica set before attempting approvals.

## API

- `POST /api/auth/dev-login` (development only)
- `GET /api/auth/me`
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
