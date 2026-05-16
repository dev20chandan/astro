import express from "express";
import { createProfile, getAllAstrologers, getAstrologerById, getMyProfile } from "../controllers/astrologerController.js";
import { verifyToken, isAstrologer } from "../middleware/authMiddleware.js";

const AstrologerRouter = express.Router();

AstrologerRouter.get("/my-profile", verifyToken, getMyProfile);
AstrologerRouter.post("/profile", verifyToken, isAstrologer, createProfile);
AstrologerRouter.get("/all", getAllAstrologers);
AstrologerRouter.get("/:id", getAstrologerById);

export default AstrologerRouter;