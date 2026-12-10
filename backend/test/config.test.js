import test from "node:test";
import assert from "node:assert/strict";

test("development authentication is explicitly disabled in production", async () => {
  const original = { ...process.env };
  process.env.NODE_ENV = "production";
  process.env.DEVELOPMENT_AUTH_ENABLED = "true";
  process.env.JWT_SECRET = "x".repeat(40);
  process.env.MONGODB_URI = "mongodb://localhost/test";
  try {
    await assert.rejects(import(`../src/config/env.js?test=${Date.now()}`), /cannot be enabled in production/);
  } finally {
    process.env = original;
  }
});

test("room available seats never fall below zero", async () => {
  const Room = (await import("../src/models/Room.js")).default;
  const room = new Room({ roomNo: "X-1", capacity: 2, floor: 1, monthlyRent: 1, occupiedSeats: 3 });
  assert.equal(room.toJSON().availableSeats, 0);
});
