import { protect } from "../middleware/authMiddleware";
import {
  createResident,
  getResident,
  getResidentByBuilding,
  login,
  forgotPassword,
  resetPassword,
  profile,
  updateProfile,
  updateProfileByAdmin,
  getResidentById,
} from "../controllers/residentController";
import express from "express";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.get("/", protect, authorize(["SuperAdmin"]), getResident);
router.get(
  "/building",
  protect,
  authorize(["BuildingManager"]),
  getResidentByBuilding
);
router.post(
  "/create-resident",
  protect,
  authorize(["BuildingManager", "Owner"]),
  createResident
);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password", resetPassword);
router.get("/profile", protect, profile);
router.patch("/profile", protect, updateProfile);
router.patch(
  "/profile-admin/:id",
  protect,
  authorize(["SuperAdmin", "BuildingManager"]),
  updateProfileByAdmin
);
router.get("/:id", protect, authorize(["BuildingManager"]), getResidentById);

export default router;
