import { Router } from "express";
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
import authRoutes from "./authRoutes.js";
import profileRoutes from "./profileRoutes.js";
import wardenRoutes from "./wardenRoutes.js";

const router = Router();

router.get("/health", (_req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/warden", wardenRoutes);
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
