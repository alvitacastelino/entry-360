import express from "express";
import {
  createBuildingExpense,
  getAllBuildingExpenses,
  getBuildingExpensesByBuilding,
  getBuildingExpenseById,
  updateBuildingExpense,
  deleteBuildingExpense,
} from "../controllers/buildingExpenseController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.post(
  "/",
  protect,
  authorize(["BuildingManager"]),
  createBuildingExpense
);
router.get("/", protect, authorize(["SuperAdmin"]), getAllBuildingExpenses);
router.get("/building", protect, getBuildingExpensesByBuilding);
router.get("/:id", protect, getBuildingExpenseById);
router.patch(
  "/:id",
  protect,
  authorize(["BuildingManager"]),
  updateBuildingExpense
);
router.delete(
  "/:id",
  protect,
  authorize(["BuildingManager"]),
  deleteBuildingExpense
);

export default router;
