import {
  INITIAL_ALLOCATIONS,
  INITIAL_APPLICATIONS,
  INITIAL_ROOMS,
  MOCK_USERS
} from "../data/mockAllocationData.js";

const STORAGE_KEYS = {
  rooms: "hostelMockRooms",
  applications: "hostelMockApplications",
  allocations: "hostelMockAllocations"
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function initializeMockData() {
  const initialData = {
    [STORAGE_KEYS.rooms]: INITIAL_ROOMS,
    [STORAGE_KEYS.applications]: INITIAL_APPLICATIONS,
    [STORAGE_KEYS.allocations]: INITIAL_ALLOCATIONS
  };

  Object.entries(initialData).forEach(([key, value]) => {
    if (localStorage.getItem(key) === null) {
      localStorage.setItem(key, JSON.stringify(clone(value)));
    }
  });
}

function readCollection(key) {
  initializeMockData();
  const rawValue = localStorage.getItem(key);

  try {
    const value = JSON.parse(rawValue);
    if (!Array.isArray(value)) throw new Error("Stored data is not an array.");
    return value;
  } catch {
    throw new Error("Temporary mock data could not be read. Clear the site storage and refresh.");
  }
}

function writeCollection(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getUser(userId) {
  return MOCK_USERS.find((user) => user.id === userId);
}

function getOccupiedSeats(room) {
  const occupiedSeats = Number(room.occupiedSeats);
  if (!Number.isFinite(occupiedSeats)) return 0;
  return Math.max(0, Math.min(room.capacity, occupiedSeats));
}

function getAvailableSeats(room) {
  return room.capacity - getOccupiedSeats(room);
}

function decorateApplication(application, rooms = readCollection(STORAGE_KEYS.rooms)) {
  const room = rooms.find((item) => item._id === application.roomId);
  const user = getUser(application.userId);
  return {
    ...application,
    roomId: room ?? null,
    userId: user ?? null
  };
}

function decorateAllocation(allocation, rooms = readCollection(STORAGE_KEYS.rooms)) {
  const room = rooms.find((item) => item._id === allocation.roomId);
  return {
    ...allocation,
    roomId: room ?? null
  };
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getActiveAllocation(userId, allocations = readCollection(STORAGE_KEYS.allocations)) {
  return allocations.find(
    (allocation) => allocation.userId === userId && allocation.status === "active"
  );
}

function signIn(email) {
  initializeMockData();
  const user = MOCK_USERS.find((item) => item.email === email);
  if (!user) throw new Error("Select a valid demo account.");
  return {
    token: `mock-token-${user.id}`,
    user: clone(user)
  };
}

function getCurrentUser(token) {
  initializeMockData();
  const user = MOCK_USERS.find((item) => token === `mock-token-${item.id}`);
  if (!user) throw new Error("The temporary demo session is no longer valid.");
  return clone(user);
}

function getStudentDashboard(userId) {
  const rooms = readCollection(STORAGE_KEYS.rooms);
  const applications = readCollection(STORAGE_KEYS.applications);
  const allocations = readCollection(STORAGE_KEYS.allocations);
  const userApplications = applications
    .filter((application) => application.userId === userId)
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .map((application) => decorateApplication(application, rooms));
  const userAllocations = allocations
    .filter((allocation) => allocation.userId === userId)
    .sort((first, second) => second.startDate.localeCompare(first.startDate))
    .map((allocation) => decorateAllocation(allocation, rooms));

  return {
    rooms: rooms
      .filter((room) => getAvailableSeats(room) > 0)
      .map((room) => ({ ...room, availableSeats: getAvailableSeats(room) })),
    requests: userApplications,
    active: userAllocations.find((allocation) => allocation.status === "active") ?? null,
    history: userAllocations
  };
}

function getWardenDashboard() {
  const rooms = readCollection(STORAGE_KEYS.rooms);
  const applications = readCollection(STORAGE_KEYS.applications);
  return {
    requests: applications
      .filter((application) => application.status === "pending")
      .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
      .map((application) => decorateApplication(application, rooms))
  };
}

function applyForRoom(userId, roomId) {
  const applications = readCollection(STORAGE_KEYS.applications);
  const allocations = readCollection(STORAGE_KEYS.allocations);
  const rooms = readCollection(STORAGE_KEYS.rooms);

  if (getActiveAllocation(userId, allocations)) {
    throw new Error("You already have an active allocation.");
  }

  if (applications.some(
    (application) => application.userId === userId && application.status === "pending"
  )) {
    throw new Error("You already have a pending room application.");
  }

  const room = rooms.find((item) => item._id === roomId);
  if (!room) throw new Error("The requested room could not be found.");
  if (getAvailableSeats(room) <= 0) throw new Error("The requested room is full.");

  applications.push({
    _id: createId("application"),
    userId,
    roomId,
    status: "pending",
    createdAt: new Date().toISOString()
  });
  writeCollection(STORAGE_KEYS.applications, applications);
}

function approveApplication(applicationId) {
  const applications = readCollection(STORAGE_KEYS.applications);
  const allocations = readCollection(STORAGE_KEYS.allocations);
  const rooms = readCollection(STORAGE_KEYS.rooms);
  const application = applications.find((item) => item._id === applicationId);

  if (!application) throw new Error("The application could not be found.");
  if (application.status !== "pending") {
    throw new Error("Only pending applications can be approved.");
  }
  if (getActiveAllocation(application.userId, allocations)) {
    throw new Error("This student already has an active allocation.");
  }

  const room = rooms.find((item) => item._id === application.roomId);
  if (!room) throw new Error("The requested room could not be found.");
  if (getAvailableSeats(room) <= 0) throw new Error("The requested room is full.");

  application.status = "approved";
  room.occupiedSeats = getOccupiedSeats(room) + 1;
  allocations.push({
    _id: createId("allocation"),
    userId: application.userId,
    roomId: application.roomId,
    status: "active",
    startDate: new Date().toISOString(),
    endDate: null
  });

  writeCollection(STORAGE_KEYS.applications, applications);
  writeCollection(STORAGE_KEYS.rooms, rooms);
  writeCollection(STORAGE_KEYS.allocations, allocations);
}

function rejectApplication(applicationId) {
  const applications = readCollection(STORAGE_KEYS.applications);
  const application = applications.find((item) => item._id === applicationId);

  if (!application) throw new Error("The application could not be found.");
  if (application.status !== "pending") {
    throw new Error("Only pending applications can be rejected.");
  }

  application.status = "rejected";
  writeCollection(STORAGE_KEYS.applications, applications);
}

function vacateRoom(userId) {
  const allocations = readCollection(STORAGE_KEYS.allocations);
  const rooms = readCollection(STORAGE_KEYS.rooms);
  const allocation = getActiveAllocation(userId, allocations);

  if (!allocation) throw new Error("You do not have an active allocation.");

  const room = rooms.find((item) => item._id === allocation.roomId);
  if (!room) throw new Error("The allocated room could not be found.");

  allocation.status = "vacated";
  allocation.endDate = new Date().toISOString();
  room.occupiedSeats = Math.max(0, getOccupiedSeats(room) - 1);

  writeCollection(STORAGE_KEYS.allocations, allocations);
  writeCollection(STORAGE_KEYS.rooms, rooms);
}

export const mockAllocationService = {
  initializeMockData,
  signIn,
  getCurrentUser,
  getStudentDashboard,
  getWardenDashboard,
  applyForRoom,
  approveApplication,
  rejectApplication,
  vacateRoom
};
