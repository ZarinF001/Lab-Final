import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import User from "../models/User.js";
import { HttpError } from "../utils/httpError.js";
import { toPublicUser } from "../utils/publicUser.js";
import { assertLoginInput, assertRegisterInput } from "../validators/userValidator.js";

function authResponse(user) {
  const token = jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: String(user._id),
    expiresIn: config.jwtExpiresIn
  });
  return { token, expiresIn: config.jwtExpiresIn, user: toPublicUser(user) };
}

function handleWriteError(error, next) {
  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern ?? {})[0];
    const message = field === "email"
      ? "An account with this email already exists."
      : field === "studentId"
        ? "An account with this student ID already exists."
        : "This account already exists.";
    return next(new HttpError(409, message, field ? { [field]: message } : undefined));
  }
  return next(error);
}

export async function register(req, res, next) {
  try {
    if (req.body?.role !== undefined && String(req.body.role).trim().toLowerCase() !== "student") {
      return next(new HttpError(403, "Warden accounts are created by the seed script."));
    }
    const input = assertRegisterInput(req.body ?? {});
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await User.create({
      name: input.name,
      email: input.email,
      studentId: input.studentId,
      passwordHash,
      role: "student",
      phone: ""
    });
    return res.status(201).json(authResponse(user));
  } catch (error) {
    return handleWriteError(error, next);
  }
}

export async function login(req, res, next) {
  try {
    const input = assertLoginInput(req.body ?? {});
    const user = await User.findOne({ email: input.email });
    const passwordMatches = user
      ? await bcrypt.compare(input.password, user.passwordHash)
      : false;
    if (!user || !passwordMatches) {
      return next(new HttpError(401, "Invalid email or password."));
    }
    return res.json(authResponse(user));
  } catch (error) {
    return next(error);
  }
}

export function currentUser(req, res) {
  return res.json({ user: toPublicUser(req.user) });
}
