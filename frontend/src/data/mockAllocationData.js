export const MOCK_USERS = [
  {
    id: "student-1001",
    name: "Sam Student",
    email: "student1@hostel.test",
    studentId: "STU-1001",
    role: "student"
  },
  {
    id: "student-1002",
    name: "Taylor Student",
    email: "student2@hostel.test",
    studentId: "STU-1002",
    role: "student"
  },
  {
    id: "student-1003",
    name: "Jordan Student",
    email: "student3@hostel.test",
    studentId: "STU-1003",
    role: "student"
  },
  {
    id: "warden-1",
    name: "Alex Warden",
    email: "warden@hostel.test",
    role: "warden"
  }
];

export const INITIAL_ROOMS = [
  {
    _id: "room-101",
    roomNo: "101",
    building: "A Block",
    floor: 1,
    capacity: 4,
    occupiedSeats: 2,
    monthlyRent: 120
  },
  {
    _id: "room-102",
    roomNo: "102",
    building: "A Block",
    floor: 1,
    capacity: 2,
    occupiedSeats: 2,
    monthlyRent: 150
  },
  {
    _id: "room-201",
    roomNo: "201",
    building: "B Block",
    floor: 2,
    capacity: 4,
    occupiedSeats: 1,
    monthlyRent: 110
  },
  {
    _id: "room-301",
    roomNo: "301",
    building: "C Block",
    floor: 3,
    capacity: 2,
    occupiedSeats: 0,
    monthlyRent: 140
  },
  {
    _id: "room-401",
    roomNo: "401",
    building: "D Block",
    floor: 4,
    capacity: 1,
    occupiedSeats: 1,
    monthlyRent: 180
  }
];

export const INITIAL_APPLICATIONS = [
  {
    _id: "application-1",
    userId: "student-1001",
    roomId: "room-201",
    status: "pending",
    createdAt: "2026-12-01T09:30:00.000Z"
  },
  {
    _id: "application-2",
    userId: "student-1002",
    roomId: "room-101",
    status: "approved",
    createdAt: "2026-11-20T08:15:00.000Z"
  },
  {
    _id: "application-3",
    userId: "student-1003",
    roomId: "room-102",
    status: "rejected",
    createdAt: "2026-11-25T14:45:00.000Z"
  },
  {
    _id: "application-4",
    userId: "student-1003",
    roomId: "room-301",
    status: "pending",
    createdAt: "2026-12-03T11:00:00.000Z"
  }
];

export const INITIAL_ALLOCATIONS = [
  {
    _id: "allocation-1",
    userId: "student-1002",
    roomId: "room-101",
    status: "active",
    startDate: "2026-11-22T10:00:00.000Z",
    endDate: null
  }
];
