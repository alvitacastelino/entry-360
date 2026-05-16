import { Router } from "express";
import {
  createUnit,
  allUnits,
  unitById,
  updateUnit,
  unitsByBuilding,
  getUnitsByUser,
} from "../controllers/unitController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

const router = Router();

router.get(
  "/building",
  protect,
  authorize(["BuildingManager", "SecurityOfficer"]),
  unitsByBuilding
);
router.get("/my-units", protect, getUnitsByUser);
router.post("/", protect, authorize(["BuildingManager"]), createUnit);
router.get("/", protect, authorize(["SuperAdmin"]), allUnits);
router.get("/:id", protect, unitById);
router.patch(
  "/:id",
  protect,
  authorize(["BuildingManager", "Owner"]),
  updateUnit
);

export default router;
