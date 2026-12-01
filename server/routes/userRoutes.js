import { Router } from "express";
import { searchUsers, updateProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", searchUsers);
router.put("/profile", updateProfile);

export default router;
