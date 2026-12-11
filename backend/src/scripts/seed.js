import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { config } from "../config/env.js";
import Allocation from "../models/Allocation.js";
import Complaint from "../models/Complaint.js";
import Room from "../models/Room.js";
import User from "../models/User.js";

async function seed() {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
  const passwordHash = await bcrypt.hash(config.seedPassword, 12);

  await Promise.all([
    Allocation.deleteMany({}),
    Complaint.deleteMany({}),
    Room.deleteMany({}),
    User.deleteMany({})
  ]);

  const [warden, student1, student2, student3] = await User.create([
    {
      name: "Alex Warden",
      email: "warden@hostel.test",
      studentId: "WARDEN-001",
      phone: "01710000001",
      passwordHash,
      role: "warden"
    },
    {
      name: "Sam Student",
      email: "student1@hostel.test",
      studentId: "STU-1001",
      phone: "01710000002",
      passwordHash,
      role: "student",
      allocationState: "active"
    },
    {
      name: "Taylor Student",
      email: "student2@hostel.test",
      studentId: "STU-1002",
      phone: "01710000003",
      passwordHash,
      role: "student",
      allocationState: "pending"
    },
    {
      name: "Jordan Student",
      email: "student3@hostel.test",
      studentId: "STU-1003",
      phone: "01710000004",
      passwordHash,
      role: "student"
    }
  ]);
  const rooms = await Room.create([
    { roomNo: "A-101", capacity: 2, floor: 1, monthlyRent: 350, occupiedSeats: 1 },
    { roomNo: "A-102", capacity: 2, floor: 1, monthlyRent: 350, occupiedSeats: 0 },
    { roomNo: "B-201", capacity: 1, floor: 2, monthlyRent: 450, occupiedSeats: 0 }
  ]);

  const allocations = await Allocation.create([
    {
      userId: student1._id,
      roomId: rooms[0]._id,
      startDate: new Date(),
      status: "active"
    },
    {
      userId: student2._id,
      roomId: rooms[1]._id,
      status: "pending"
    }
  ]);
  await Complaint.create({
    userId: student1._id,
    roomId: rooms[0]._id,
    category: "Maintenance",
    description: "The desk light needs repair.",
    status: "open"
  });

  console.log(
    `Seed complete: ${await User.countDocuments()} users (warden ${warden.email}), ` +
    `${await Room.countDocuments()} rooms, ${await Allocation.countDocuments()} allocations, ` +
    `${await Complaint.countDocuments()} complaint. Active allocation: ${allocations[0]._id}.`
  );
  console.log("Sign in with email and the seed password. Warden: warden@hostel.test. Students: student1@hostel.test, student2@hostel.test, student3@hostel.test");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
