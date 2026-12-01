import { Router } from "express";
import {
  getMessages,
  markMessagesAsRead,
  sendMessage,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = Router();

router.use(protect);
router.get("/:conversationId", getMessages);
router.post("/:conversationId", upload.array("attachments", 5), sendMessage);
router.put("/:conversationId/read", markMessagesAsRead);

export default router;
