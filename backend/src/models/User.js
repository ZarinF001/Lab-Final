import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    studentId: { type: String, required: true, unique: true, trim: true },
    phone: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator(value) {
          return value === "" || /^01\d{9}$/.test(value);
        },
        message: "Phone must be 11 digits and start with 01."
      }
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["student", "warden"], required: true },
    allocationState: { type: String, enum: ["none", "pending", "active"], default: "none" }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
