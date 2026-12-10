import Room from "../models/Room.js";

export async function availableRooms(_req, res, next) {
  try {
    const rooms = await Room.find({ $expr: { $lt: ["$occupiedSeats", "$capacity"] } })
      .sort({ floor: 1, roomNo: 1 })
      .lean();
    return res.json({
      rooms: rooms.map((room) => ({ ...room, availableSeats: room.capacity - room.occupiedSeats }))
    });
  } catch (error) {
    return next(error);
  }
}
