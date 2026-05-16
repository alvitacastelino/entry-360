import { protect } from "../middleware/authMiddleware";
import {
  loginSuperAdmin,
  registerSuperAdmin,
  forgotPassword,
  resetPassword,
  profile,
  updateProfile,
} from "../controllers/superAdminController";
import express from "express";

const router = express.Router();

router.post("/signup", registerSuperAdmin);
router.post("/login", loginSuperAdmin);
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password/:token", resetPassword);
router.get("/profile", protect, profile);
router.patch("/profile", protect, updateProfile);

export default router;
