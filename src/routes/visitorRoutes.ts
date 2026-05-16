import express from "express";
import {
  createVisitor,
  getAllVisitors,
  getVisitorById,
  getVisitorByUnit,
  getVisitorByBuilding,
  updateVisitor,
  deleteVisitor,
  updateStatus,
  inviteVisitor,
  verifyVisitor,
} from "../controllers/visitorController";
import { authorize } from "../middleware/roleMiddleware";
import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.get(
  "/building",
  protect,
  authorize(["BuildingManager","SecurityOfficer"]),
  getVisitorByBuilding
);
router.get("/unit/:id", protect, getVisitorByUnit);
router.patch("/status/:id", protect, updateStatus);
router.post("/invite", protect, inviteVisitor);
router.patch("/verify", protect, authorize(["SecurityOfficer"]), verifyVisitor);
router.post("/", protect, authorize(["SecurityOfficer"]), createVisitor);
router.get("/", protect, authorize(["SuperAdmin"]), getAllVisitors);
router.get("/:id", protect, getVisitorById);
router.patch("/:id", protect, updateVisitor);
router.delete("/:id", protect, authorize(["BuildingManager"]), deleteVisitor);

export default router;
