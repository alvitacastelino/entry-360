import express from "express";
import {
  createUnitExpense,
  getAllUnitExpenses,
  getUnitExpensesByBuilding,
  getUnitExpensesByUnit,
  updateUnitExpense,
  deleteUnitExpense,
  getUnitExpensesById,
} from "../controllers/unitExpenseController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.post("/", protect, authorize(["Owner"]), createUnitExpense);
router.get("/", protect, authorize(["SuperAdmin"]), getAllUnitExpenses);
router.get(
  "/building",
  protect,
  authorize(["BuildingManager"]),
  getUnitExpensesByBuilding
);
router.get("/units/:id", protect, getUnitExpensesByUnit);
router.get("/:id", protect, getUnitExpensesById);
router.patch(
  "/:id",
  protect,
  authorize(["BuildingManager"]),
  updateUnitExpense
);
router.delete(
  "/:id",
  protect,
  authorize(["BuildingManager"]),
  deleteUnitExpense
);

export default router;
