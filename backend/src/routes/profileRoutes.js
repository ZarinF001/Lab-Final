import { Router } from "express";
import { getMyProfile, updateMyProfile } from "../controllers/profileController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);
router.get("/", getMyProfile);
router.patch("/", updateMyProfile);

export default router;
