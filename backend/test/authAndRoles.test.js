import assert from "node:assert/strict";
import test, { mock } from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET ??= "test-secret-key-at-least-32-characters-long";
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/hostel_allocation_test";
process.env.JWT_EXPIRES_IN ??= "30m";

const { config } = await import("../src/config/env.js");
const { default: User } = await import("../src/models/User.js");
const { login, register } = await import("../src/controllers/authController.js");
const { getMyProfile, updateMyProfile } = await import("../src/controllers/profileController.js");
const { authenticate, requireRole } = await import("../src/middleware/auth.js");

function makeRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

test("register hashes password, creates student, and issues a 30m JWT", async (t) => {
  let createdDoc;
  t.mock.method(User, "create", async (doc) => {
    createdDoc = doc;
    return {
      _id: "user-101",
      name: doc.name,
      email: doc.email,
      studentId: doc.studentId,
      phone: doc.phone,
      role: doc.role,
      passwordHash: doc.passwordHash
    };
  });

  const req = {
    body: {
      name: "Amina Karim",
      email: "amina@hostel.test",
      studentId: "stu-3001",
      password: "Password123"
    }
  };
  const res = makeRes();
  let nextErr = null;
  await register(req, res, (err) => {
    nextErr = err;
  });

  assert.equal(nextErr, null);
  assert.equal(res.statusCode, 201);
  assert.equal(createdDoc.role, "student");
  assert.notEqual(createdDoc.passwordHash, "Password123");
  assert.equal(await bcrypt.compare("Password123", createdDoc.passwordHash), true);
  assert.equal(res.body.expiresIn, "30m");
  assert.equal(res.body.user.role, "student");
  assert.equal(Object.hasOwn(res.body.user, "passwordHash"), false);

  const decoded = jwt.verify(res.body.token, config.jwtSecret);
  assert.equal(decoded.sub, "user-101");
  assert.equal(decoded.role, "student");
  assert.equal(decoded.exp - decoded.iat, 30 * 60);
});

test("register blocks warden role creation", async () => {
  const req = {
    body: {
      name: "Fake Warden",
      email: "fake@hostel.test",
      studentId: "WARDEN-99",
      password: "Password123",
      role: "warden"
    }
  };
  const res = makeRes();
  let nextErr = null;
  await register(req, res, (err) => {
    nextErr = err;
  });

  assert.equal(nextErr.status, 403);
  assert.match(nextErr.message, /seed script/i);
});

test("register maps duplicate email and studentId to 409 with field errors", async (t) => {
  t.mock.method(User, "create", async () => {
    const err = new Error("Duplicate key");
    err.code = 11000;
    err.keyPattern = { studentId: 1 };
    throw err;
  });

  const req = {
    body: {
      name: "Amina Karim",
      email: "amina@hostel.test",
      studentId: "STU-3001",
      password: "Password123"
    }
  };
  const res = makeRes();
  let nextErr = null;
  await register(req, res, (err) => {
    nextErr = err;
  });

  assert.equal(nextErr.status, 409);
  assert.match(nextErr.errors.studentId, /student ID already exists/i);
});

test("login verifies hashed password and returns 30m JWT or 401 on wrong password", async (t) => {
  const passwordHash = await bcrypt.hash("CorrectPass1", 10);
  t.mock.method(User, "findOne", async ({ email }) => (
    email === "student1@hostel.test"
      ? {
          _id: "stu-1",
          name: "Sam Student",
          email: "student1@hostel.test",
          studentId: "STU-1001",
          phone: "01710000002",
          role: "student",
          passwordHash
        }
      : null
  ));

  const okRes = makeRes();
  let okErr = null;
  await login({ body: { email: "student1@hostel.test", password: "CorrectPass1" } }, okRes, (err) => {
    okErr = err;
  });
  assert.equal(okErr, null);
  assert.equal(okRes.body.expiresIn, "30m");
  const decoded = jwt.verify(okRes.body.token, config.jwtSecret);
  assert.equal(decoded.exp - decoded.iat, 30 * 60);

  const badRes = makeRes();
  let badErr = null;
  await login({ body: { email: "student1@hostel.test", password: "WrongPassword" } }, badRes, (err) => {
    badErr = err;
  });
  assert.equal(badErr.status, 401);
});

test("authenticate rejects missing/expired tokens and requireRole blocks students on warden routes", async (t) => {
  const studentUser = {
    _id: "stu-1",
    name: "Sam Student",
    email: "student1@hostel.test",
    studentId: "STU-1001",
    phone: "01710000002",
    role: "student"
  };

  t.mock.method(User, "findById", (id) => ({
    select: async () => (id === "stu-1" ? studentUser : null)
  }));

  // Missing token -> 401
  const missingRes = makeRes();
  await authenticate({ get: () => undefined }, missingRes, () => {});
  assert.equal(missingRes.statusCode, 401);

  // Expired token -> 401
  const expiredToken = jwt.sign({ role: "student" }, config.jwtSecret, {
    subject: "stu-1",
    expiresIn: -10
  });
  const expiredRes = makeRes();
  await authenticate({ get: () => `Bearer ${expiredToken}` }, expiredRes, () => {});
  assert.equal(expiredRes.statusCode, 401);

  // Valid student token -> authenticates, then requireRole("warden") -> 403
  const validToken = jwt.sign({ role: "student" }, config.jwtSecret, {
    subject: "stu-1",
    expiresIn: "30m"
  });
  const req = { get: () => `Bearer ${validToken}` };
  let authed = false;
  await authenticate(req, makeRes(), () => {
    authed = true;
  });
  assert.equal(authed, true);
  assert.equal(req.user.role, "student");

  const forbiddenRes = makeRes();
  let passedWardenGuard = false;
  requireRole("warden")(req, forbiddenRes, () => {
    passedWardenGuard = true;
  });
  assert.equal(passedWardenGuard, false);
  assert.equal(forbiddenRes.statusCode, 403);
});

test("profile controller views and updates only own name and 01 phone number", async (t) => {
  const storedUser = {
    _id: "stu-1",
    name: "Sam Student",
    email: "student1@hostel.test",
    studentId: "STU-1001",
    phone: "01710000002",
    role: "student",
    async save() {
      return this;
    }
  };

  t.mock.method(User, "findById", (id) => ({
    select: async () => (id === "stu-1" ? storedUser : null)
  }));

  const getRes = makeRes();
  getMyProfile({ user: storedUser }, getRes);
  assert.equal(getRes.body.user.id, "stu-1");
  assert.equal(getRes.body.user.phone, "01710000002");

  const patchRes = makeRes();
  let patchErr = null;
  await updateMyProfile(
    { user: { _id: "stu-1" }, body: { name: "Samira Student", phone: "01812345678" } },
    patchRes,
    (err) => {
      patchErr = err;
    }
  );
  assert.equal(patchErr, null);
  assert.equal(patchRes.body.user.name, "Samira Student");
  assert.equal(patchRes.body.user.phone, "01812345678");

  let roleErr = null;
  await updateMyProfile(
    { user: { _id: "stu-1" }, body: { name: "Samira Student", phone: "01812345678", role: "warden" } },
    makeRes(),
    (err) => {
      roleErr = err;
    }
  );
  assert.equal(roleErr.status, 400);
  mock.reset();
});
