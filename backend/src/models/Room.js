import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNo: { type: String, required: true, unique: true, trim: true },
    capacity: { type: Number, required: true, min: 1 },
    floor: { type: Number, required: true },
    monthlyRent: { type: Number, required: true, min: 0 },
    occupiedSeats: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

roomSchema.virtual("availableSeats").get(function () {
  return Math.max(0, this.capacity - this.occupiedSeats);
});
roomSchema.set("toJSON", { virtuals: true });

export default mongoose.model("Room", roomSchema);
