import { Router } from "express";
import { getMessages, getUsersForSidebar, markSeen, sendMessage } from "../controllers/message.controller.js";
import { protectRoute } from "../middleware/auth.js";

const router = Router();

router.use(protectRoute);
router.get("/users", getUsersForSidebar);
router.get("/:id", getMessages);
router.put("/seen/:id", markSeen);
router.post("/send/:id", sendMessage);

export default router;
