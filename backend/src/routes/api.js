import { Router } from "express";
import { currentUser, devLogin } from "../controllers/authController.js";
import {
  applyForRoom,
  approveRequest,
  myActive,
  myHistory,
  myRequests,
  pendingRequests,
  rejectRequest,
  vacateRoom
} from "../controllers/allocationController.js";
import { availableRooms } from "../controllers/roomController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/health", (_req, res) => res.json({ status: "ok" }));
router.post("/auth/dev-login", devLogin);
router.get("/auth/me", authenticate, currentUser);
router.get("/rooms/available", authenticate, requireRole("student"), availableRooms);

router.post("/allocations/apply", authenticate, requireRole("student"), applyForRoom);
router.get("/allocations/my-requests", authenticate, requireRole("student"), myRequests);
router.get("/allocations/my-active", authenticate, requireRole("student"), myActive);
router.get("/allocations/my-history", authenticate, requireRole("student"), myHistory);
router.post("/allocations/vacate", authenticate, requireRole("student"), vacateRoom);
router.get("/allocations/pending", authenticate, requireRole("warden"), pendingRequests);
router.patch("/allocations/:id/approve", authenticate, requireRole("warden"), approveRequest);
router.patch("/allocations/:id/reject", authenticate, requireRole("warden"), rejectRequest);

export default router;
