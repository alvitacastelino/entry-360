import { protect } from "../middleware/authMiddleware";
import {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  getAnnouncementsByBuilding,
} from "../controllers/announcementController";
import express from "express";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.get("/building", protect, getAnnouncementsByBuilding);
router.get("/", protect, authorize(["SuperAdmin"]), getAnnouncements);
router.post("/", protect, authorize(["BuildingManager"]), createAnnouncement);
router.get("/:id", protect, getAnnouncementById);
router.patch(
  "/:id",
  protect,
  authorize(["BuildingManager"]),
  updateAnnouncement
);
router.delete(
  "/:id",
  protect,
  authorize(["BuildingManager"]),
  deleteAnnouncement
);

export default router;
