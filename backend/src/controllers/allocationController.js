import mongoose from "mongoose";
import Allocation from "../models/Allocation.js";
import Room from "../models/Room.js";
import User from "../models/User.js";

const studentData = [
  { path: "userId", select: "name studentId email" },
  { path: "roomId", select: "roomNo capacity floor monthlyRent" }
];

export async function applyForRoom(req, res, next) {
  const { roomId } = req.body;
  if (!mongoose.isValidObjectId(roomId)) {
    return res.status(400).json({ message: "A valid roomId is required." });
  }

  const session = await mongoose.startSession();
  try {
    let application;
    await session.withTransaction(async () => {
      const room = await Room.findOne({
        _id: roomId,
        $expr: { $lt: ["$occupiedSeats", "$capacity"] }
      }).session(session);
      if (!room) {
        const error = new Error("That room has no available seats.");
        error.status = 409;
        throw error;
      }

      const student = await User.findOneAndUpdate(
        { _id: req.user._id, role: "student", allocationState: "none" },
        { $set: { allocationState: "pending" } },
        { new: true, session }
      );
      if (!student) {
        const error = new Error("You already have a pending request or active allocation.");
        error.status = 409;
        throw error;
      }
      [application] = await Allocation.create(
        [{ userId: student._id, roomId: room._id, status: "pending" }],
        { session }
      );
    });
    return res.status(201).json({ message: "Room request submitted.", application });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
}

export async function myRequests(req, res, next) {
  try {
    const requests = await Allocation.find({ userId: req.user._id, status: "pending" })
      .populate("roomId", "roomNo capacity floor monthlyRent")
      .sort({ createdAt: -1 });
    return res.json({ requests });
  } catch (error) {
    return next(error);
  }
}

export async function myActive(req, res, next) {
  try {
    const allocation = await Allocation.findOne({ userId: req.user._id, status: "active" })
      .populate("roomId", "roomNo capacity floor monthlyRent");
    return res.json({ allocation });
  } catch (error) {
    return next(error);
  }
}

export async function myHistory(req, res, next) {
  try {
    const allocations = await Allocation.find({
      userId: req.user._id,
      status: { $in: ["completed", "rejected"] }
    })
      .populate("roomId", "roomNo floor monthlyRent")
      .sort({ updatedAt: -1 });
    return res.json({ allocations });
  } catch (error) {
    return next(error);
  }
}

export async function pendingRequests(_req, res, next) {
  try {
    const requests = await Allocation.find({ status: "pending" })
      .populate(studentData)
      .sort({ createdAt: 1 });
    return res.json({ requests });
  } catch (error) {
    return next(error);
  }
}

export async function approveRequest(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid request id." });
  }

  const session = await mongoose.startSession();
  try {
    let approved;
    await session.withTransaction(async () => {
      const request = await Allocation.findOne({
        _id: req.params.id,
        status: "pending"
      }).session(session);
      if (!request) {
        const error = new Error("Pending request not found.");
        error.status = 404;
        throw error;
      }

      const room = await Room.findOneAndUpdate(
        {
          _id: request.roomId,
          $expr: { $lt: ["$occupiedSeats", "$capacity"] }
        },
        { $inc: { occupiedSeats: 1 } },
        { new: true, session }
      );
      if (!room) {
        const error = new Error("Room is full; this request cannot be approved.");
        error.status = 409;
        throw error;
      }

      const student = await User.findOneAndUpdate(
        { _id: request.userId, allocationState: "pending" },
        { $set: { allocationState: "active" } },
        { new: true, session }
      );
      if (!student) {
        const error = new Error("Student no longer has this pending request.");
        error.status = 409;
        throw error;
      }

      request.status = "active";
      request.startDate = new Date();
      await request.save({ session });
      approved = request;
    });
    return res.json({ message: "Room request approved.", allocation: approved });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
}

export async function rejectRequest(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid request id." });
  }

  const session = await mongoose.startSession();
  try {
    let rejected;
    await session.withTransaction(async () => {
      const request = await Allocation.findOneAndUpdate(
        { _id: req.params.id, status: "pending" },
        { $set: { status: "rejected", endDate: new Date() } },
        { new: true, session }
      );
      if (!request) {
        const error = new Error("Pending request not found.");
        error.status = 404;
        throw error;
      }
      const student = await User.findOneAndUpdate(
        { _id: request.userId, allocationState: "pending" },
        { $set: { allocationState: "none" } },
        { new: true, session }
      );
      if (!student) {
        const error = new Error("Student request state could not be updated.");
        error.status = 409;
        throw error;
      }
      rejected = request;
    });
    return res.json({ message: "Room request rejected.", request: rejected });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
}

export async function vacateRoom(req, res, next) {
  const session = await mongoose.startSession();
  try {
    let vacated;
    await session.withTransaction(async () => {
      const allocation = await Allocation.findOne({
        userId: req.user._id,
        status: "active"
      }).session(session);
      if (!allocation) {
        const error = new Error("You do not have an active room allocation.");
        error.status = 409;
        throw error;
      }

      const updatedAllocation = await Allocation.findOneAndUpdate(
        { _id: allocation._id, userId: req.user._id, status: "active" },
        { $set: { status: "completed", endDate: new Date() } },
        { new: true, session }
      );
      if (!updatedAllocation) {
        const error = new Error("This allocation has already been vacated.");
        error.status = 409;
        throw error;
      }

      const room = await Room.findOneAndUpdate(
        { _id: allocation.roomId, occupiedSeats: { $gt: 0 } },
        { $inc: { occupiedSeats: -1 } },
        { new: true, session }
      );
      if (!room) {
        const error = new Error("Room occupancy is inconsistent; vacating was not completed.");
        error.status = 409;
        throw error;
      }

      const student = await User.findOneAndUpdate(
        { _id: req.user._id, allocationState: "active" },
        { $set: { allocationState: "none" } },
        { new: true, session }
      );
      if (!student) {
        const error = new Error("Student allocation state is inconsistent; vacating was not completed.");
        error.status = 409;
        throw error;
      }
      vacated = updatedAllocation;
    });
    return res.json({ message: "Room vacated.", allocation: vacated });
  } catch (error) {
    return next(error);
  } finally {
    await session.endSession();
  }
}
