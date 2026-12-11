import { HttpError } from "../utils/httpError.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STUDENT_ID_PATTERN = /^[A-Za-z0-9-]{4,20}$/;
const PHONE_PATTERN = /^01\d{9}$/;
const NAME_PATTERN = /^[\p{L}][\p{L}\s.'-]*$/u;

function reject(errors) {
  throw new HttpError(400, "Please correct the highlighted fields.", errors);
}

function cleanName(value, errors) {
  const name = String(value ?? "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80 || !NAME_PATTERN.test(name)) {
    errors.name = "Name must be 2 to 80 characters and contain only letters, spaces, apostrophes, or hyphens.";
  }
  return name;
}

function cleanEmail(value, errors) {
  const email = String(value ?? "").trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    errors.email = "Enter a valid email address.";
  }
  return email;
}

function cleanStudentId(value, errors) {
  const studentId = String(value ?? "").trim().toUpperCase();
  if (!STUDENT_ID_PATTERN.test(studentId)) {
    errors.studentId = "Student ID must be 4 to 20 letters, numbers, or hyphens.";
  }
  return studentId;
}

function cleanPassword(value, errors) {
  if (typeof value !== "string" || value.length < 8 || value.length > 72) {
    errors.password = "Password must be at least 8 characters.";
  }
  return value;
}

export function assertRegisterInput(body) {
  const source = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const errors = {};
  const name = cleanName(source.name, errors);
  const email = cleanEmail(source.email, errors);
  const studentId = cleanStudentId(source.studentId, errors);
  const password = cleanPassword(source.password, errors);
  if (Object.keys(errors).length) reject(errors);
  return { name, email, studentId, password };
}

export function assertLoginInput(body) {
  const source = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const errors = {};
  const email = cleanEmail(source.email, errors);
  if (typeof source.password !== "string" || source.password.length === 0) {
    errors.password = "Password is required.";
  }
  if (Object.keys(errors).length) reject(errors);
  return { email, password: source.password };
}

export function assertProfileInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Profile update must be a JSON object.");
  }
  const extra = Object.keys(body).filter((key) => key !== "name" && key !== "phone");
  if (extra.length) {
    throw new HttpError(400, "You can update only your name and phone.");
  }
  const errors = {};
  const name = cleanName(body.name, errors);
  const phone = String(body.phone ?? "").trim();
  if (!PHONE_PATTERN.test(phone)) {
    errors.phone = "Phone must be 11 digits and start with 01.";
  }
  if (Object.keys(errors).length) reject(errors);
  return { name, phone };
}

export const patterns = { PHONE_PATTERN };
