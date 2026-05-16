import express from "express";
import { authorize } from "../middleware/roleMiddleware";
import { protect } from "../middleware/authMiddleware";
import {
  createBuilding,
  getBuildings,
  getBuildingById,
  updateBuilding,
  deleteBuilding,
  getBuildingByManager,
} from "../controllers/buildingController";

const router = express.Router();

router.post("/", protect, authorize(["SuperAdmin"]), createBuilding);
router.get("/", protect, authorize(["SuperAdmin"]), getBuildings);
router.get(
  "/building",
  protect,
  authorize(["BuildingManager"]),
  getBuildingByManager
);
router.get("/:id", protect, getBuildingById);
router.patch("/:id", protect, updateBuilding);
router.delete("/:id", protect, authorize(["SuperAdmin"]), deleteBuilding);

export default router;
