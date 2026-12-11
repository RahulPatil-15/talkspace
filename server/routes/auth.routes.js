import { Router } from "express";
import { checkAuth, login, signup, updateProfile } from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.put("/update-profile", protectRoute, updateProfile);
router.get("/check", protectRoute, checkAuth);

export default router;
