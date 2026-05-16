import { protect } from "../middleware/authMiddleware";
import {
  createBuildingManager,
  login,
  forgotPassword,
  resetPassword,
  profile,
  updateProfile,
  allBuildingManager,
  buildingManagerById,
  deleteBuildingManager,
  updateProfileById,
} from "../controllers/buildingManagerController";
import express from "express";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.get("/", protect, authorize(["SuperAdmin"]), allBuildingManager);
router.get("/:id", protect, authorize(["SuperAdmin"]), buildingManagerById);
router.post(
  "/create-manager",
  protect,
  authorize(["SuperAdmin"]),
  createBuildingManager
);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password", resetPassword);
router.get("/profile", protect, profile);
router.patch("/profile", protect, updateProfile);
router.patch("/:id", protect, authorize(["SuperAdmin"]), updateProfileById);
router.delete(
  "/:id",
  protect,
  authorize(["SuperAdmin"]),
  deleteBuildingManager
);

export default router;
