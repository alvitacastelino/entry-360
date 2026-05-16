import { protect } from "../middleware/authMiddleware";
import {
  createRent,
  getAllRent,
  getRentById,
  getRentByUnit,
  updateRent,
  deleteRent,
  getPendingRent,
} from "../controllers/rentController";
import express from "express";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.get("/pending", protect, getPendingRent);
router.get("/", protect, authorize(["SuperAdmin"]), getAllRent);
router.get("/unit/:id", protect, getRentByUnit);
router.post("/", protect, createRent);
router.patch("/:id", protect, authorize(["SuperAdmin"]), updateRent);
router.delete("/:id", protect, authorize(["SuperAdmin"]), deleteRent);

export default router;
