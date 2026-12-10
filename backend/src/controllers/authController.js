import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import User from "../models/User.js";

export async function devLogin(req, res, next) {
  try {
    if (!config.developmentAuthEnabled || config.nodeEnv === "production") {
      return res.status(404).json({ message: "Not found." });
    }
    const email = String(req.body.email ?? "").trim().toLowerCase();
    if (!email) return res.status(400).json({ message: "A seeded user email is required." });

    const user = await User.findOne({ email }).select("_id name email studentId role");
    if (!user) return res.status(401).json({ message: "No seeded user found for that email." });
    const token = jwt.sign({}, config.jwtSecret, {
      subject: String(user._id),
      expiresIn: config.jwtExpiresIn
    });
    return res.json({ token, user });
  } catch (error) {
    return next(error);
  }
}

export function currentUser(req, res) {
  return res.json({ user: req.user });
}
