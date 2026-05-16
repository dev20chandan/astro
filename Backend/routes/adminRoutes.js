import express from "express";
import { blockUser, unblockUser, getAllUsers } from "../controllers/adminController.js";
import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken, isAdmin);


router.get("/users", getAllUsers);


router.patch("/block/:id", blockUser);


router.patch("/unblock/:id", unblockUser);

export default router;
