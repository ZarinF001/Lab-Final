import assert from "node:assert/strict";
import test from "node:test";
import { toPublicUser } from "../src/utils/publicUser.js";
import { assertProfileInput, assertRegisterInput } from "../src/validators/userValidator.js";

const validSignup = {
  name: "Fatema Rahman",
  email: "fatema@hostel.test",
  studentId: "stu-2044",
  password: "CorrectHorse1"
};

test("public profile never includes the password hash", () => {
  const user = toPublicUser({
    _id: "abc123",
    name: "Sam Student",
    email: "student1@hostel.test",
    studentId: "STU-1001",
    phone: "01710000002",
    role: "student",
    passwordHash: "not-for-the-client"
  });

  assert.equal(Object.hasOwn(user, "passwordHash"), false);
  assert.equal(user.id, "abc123");
  assert.equal(user.role, "student");
});

test("signup rejects a password shorter than 8 characters", () => {
  assert.throws(
    () => assertRegisterInput({ ...validSignup, password: "short" }),
    (error) => error.status === 400 && /8 characters/.test(error.errors.password)
  );
});

test("signup normalizes email and student ID", () => {
  const input = assertRegisterInput(validSignup);
  assert.equal(input.email, "fatema@hostel.test");
  assert.equal(input.studentId, "STU-2044");
});

test("profile update accepts only name and an 01 phone number", () => {
  assert.deepEqual(assertProfileInput({ name: "Fatema Rahman", phone: "01712345678" }), {
    name: "Fatema Rahman",
    phone: "01712345678"
  });

  assert.throws(
    () => assertProfileInput({ name: "Fatema Rahman", phone: "555-0101" }),
    (error) => error.status === 400 && /11 digits/.test(error.errors.phone)
  );

  assert.throws(
    () => assertProfileInput({ name: "Fatema Rahman", phone: "01712345678", role: "warden" }),
    (error) => error.status === 400 && /only your name and phone/.test(error.message)
  );
});
