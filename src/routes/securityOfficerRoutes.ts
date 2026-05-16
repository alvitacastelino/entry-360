import { protect } from "../middleware/authMiddleware";
import {
  createSecurityOfficer,
  login,
  forgotPassword,
  resetPassword,
  profile,
  updateProfile,
  getSecurityOfficer,
  getSecurityOfficerByBuilding,
  updateProfileByAdmin,
  getSecurityOfficerById,
} from "../controllers/securityOfficerController";
import express from "express";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.get("/", protect, authorize(["SuperAdmin"]), getSecurityOfficer);
router.get(
  "/building",
  protect,
  authorize(["BuildingManager"]),
  getSecurityOfficerByBuilding
);
router.get("/profile", protect, profile);
router.get(
  "/:id",
  protect,
  authorize(["BuildingManager"]),
  getSecurityOfficerById
);
router.post(
  "/create-security",
  protect,
  authorize(["BuildingManager"]),
  createSecurityOfficer
);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password", resetPassword);
router.patch("/profile", protect, updateProfile);
router.patch(
  "/profile-admin/:id",
  protect,
  authorize(["BuildingManager"]),
  updateProfileByAdmin
);

export default router;
