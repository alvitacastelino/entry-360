import { authorize } from "../middleware/roleMiddleware";
import {
  getOwner,
  getOwnerByBuilding,
  createOwner,
  login,
  forgotPassword,
  resetPassword,
  profile,
  updateProfile,
  updateProfileByAdmin,
  getOwnerById,
} from "../controllers/ownerController";
import express from "express";
import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/", protect, authorize(["SuperAdmin"]), getOwner);
router.get(
  "/building",
  protect,
  authorize(["BuildingManager"]),
  getOwnerByBuilding
);
router.post(
  "/create-owner",
  protect,
  authorize(["BuildingManager"]),
  createOwner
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
router.get("/:id", protect, authorize(["BuildingManager"]), getOwnerById);

export default router;
