import { Router } from "express";
import { wardenOverview } from "../controllers/wardenController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, requireRole("warden"));
router.get("/overview", wardenOverview);

export default router;
