import express from "express";
import {
  getAllIncidents,
  getIncidentsByBuilding,
  getIncidentsByUnit,
  getIncidentById,
  updateIncident,
  updateIncidentStatus,
  deleteIncident,
  createIncident,
  getIncidentsBySecurityOfficer,
} from "../controllers/incidentController";
import { protect } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";

const router = express.Router();

router.post("/", protect, authorize(["SecurityOfficer"]), createIncident);
router.get("/", protect, authorize(["SuperAdmin"]), getAllIncidents);
router.get(
  "/security-officer",
  protect,
  authorize(["SecurityOfficer"]),
  getIncidentsBySecurityOfficer
);
router.get(
  "/building",
  protect,
  authorize(["BuildingManager"]),
  getIncidentsByBuilding
);
router.get("/unit/:id", protect, getIncidentsByUnit);
router.get("/:id", protect, getIncidentById);
router.patch(
  "/:id",
  protect,
  authorize(["SecurityOfficer", "BuildingManager"]),
  updateIncident
);
router.patch(
  "/status/:id",
  protect,
  authorize(["BuildingManager"]),
  updateIncidentStatus
);
router.delete(
  "/:id",
  deleteIncident,
  protect,
  authorize(["BuildingManager"]),
  deleteIncident
);

export default router;
