import mongoose from "mongoose";

const allocationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ["pending", "active", "rejected", "completed"],
      required: true,
      default: "pending"
    }
  },
  { timestamps: true }
);

allocationSchema.index({ userId: 1, status: 1 });
allocationSchema.index({ roomId: 1, status: 1 });

export default mongoose.model("Allocation", allocationSchema);
