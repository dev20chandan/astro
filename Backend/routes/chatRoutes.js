import express from "express";
import { getChatHistory, getMyChatRooms, getOnlineStatus } from "../controllers/chatController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken);

router.get("/online-status", getOnlineStatus);


router.get("/history/:roomId", getChatHistory);


router.get("/rooms", getMyChatRooms);

export default router;
