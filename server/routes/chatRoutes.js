import { Router } from "express";
import {
  accessDirectChat,
  createGroupChat,
  getConversations,
} from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", getConversations);
router.post("/direct", accessDirectChat);
router.post("/group", createGroupChat);

export default router;
