import express from "express";
import {
  getAllMaintenance,
  getMaintenanceByUnit,
  getMaintenanceById,
  getMaintenanceByBuilding,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
} from "../controllers/maintenanceController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.get(
  "/building",
  protect,
  authorize(["BuildingManager"]),
  getMaintenanceByBuilding
);
router.get("/unit/:id", protect, getMaintenanceByUnit);
router.get("/", protect, authorize(["SuperAdmin"]), getAllMaintenance);
router.get("/:id", protect, getMaintenanceById);
router.post("/", protect, createMaintenance);
router.patch("/:id", protect, updateMaintenance);
router.delete("/:id", protect, deleteMaintenance);

export default router;
