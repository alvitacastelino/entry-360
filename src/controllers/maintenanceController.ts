import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { Maintenance, MaintenanceStatus } from "../models/Maintaince";
import { Unit } from "../models/Units";
import { sendFCMNotification } from "../utils/sendFCMNotification";
import { Owner } from "../models/Owner";
import { Resident } from "../models/Resident";

export const getAllMaintenance = asyncHandler(
  async (req: Request, res: Response) => {
    const maintenanceRequests = await Maintenance.find()
      .populate("assignedTo", "unitNumber")
      .populate("building", "name address");

    res.status(200).json({
      success: true,
      message: "Maintenance fetched successfully",
      data: maintenanceRequests,
    });
  }
);

export const getMaintenanceById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const maintenance = await Maintenance.findById(id).populate(
      "assignedTo building"
    );
    if (!maintenance) {
      res.status(404).json({
        success: false,
        message: "Maintenance request not found",
      });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Maintenance fetched successfully",
      data: maintenance,
    });
  }
);

export const getMaintenanceByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const maintenanceRequests = await Maintenance.find({ building: building })
      .populate("assignedTo", "unitNumber")
      .populate("building", "name address");

    res.status(200).json({
      success: true,
      message: "Maintenance fetched successfully",
      data: maintenanceRequests,
    });
  }
);

export const getMaintenanceByUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id } = req.user;
    const { id } = req.params;
    const { status } = req.query;

    const unit = await Unit.findOne({
      _id: id,
      $or: [{ owner: _id }, { "occupants.person": _id }],
    });

    if (!unit) {
      res.status(403).json({
        success: false,
        message: "You do not have access to this unit.",
      });
      return;
    }

    const maintenanceFilter: any = { assignedTo: id };
    if (
      status &&
      Object.values(MaintenanceStatus).includes(status as MaintenanceStatus)
    ) {
      maintenanceFilter.status = status;
    }

    const maintenances = await Maintenance.find(maintenanceFilter)
      .populate("building", "name")
      .populate("assignedTo", "unitNumber");

    res.status(200).json({
      success: true,
      message: "Maintenance fetched successfully",
      data: maintenances,
    });
  }
);

export const createMaintenance = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const { description, assignedTo, date, priority, image } = req.body;

    if (!description || !building) {
      res.status(400).json({
        success: false,
        message: "Description and building are required",
      });
      return;
    }

    const unit = await Unit.findById(assignedTo);
    if (!unit)
      res.status(404).json({ success: false, message: "Unit not found" });

    const maintenance = new Maintenance({
      description,
      assignedTo,
      building,
      date,
      priority,
      image,
    });

    await maintenance.save();

    const owner = await Owner.findById(unit.owner).select("fcm_token");
    const occupantFcmToken = owner?.fcm_token;

    await sendFCMNotification({
      title: "New Maintenance",
      body: maintenance.description,
      token: occupantFcmToken,
    });

    res.status(201).json({
      success: true,
      message: "Maintenance request created successfully",
      data: maintenance,
    });
  }
);

export const updateMaintenance = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;

    const maintenance = await Maintenance.findById(id);
    if (!maintenance) {
      res.status(404).json({
        success: false,
        message: "Maintenance request not found",
      });
      return;
    }

    Object.assign(maintenance, updates);
    await maintenance.save();

    const unit = await Unit.findById(maintenance.assignedTo);
    if (!unit)
      res.status(404).json({ success: false, message: "Unit not found" });

    let occupantFcmToken: string | undefined;
    if (unit.occupants.role === "Owner") {
      const owner = await Owner.findById(unit.occupants.person).select(
        "fcm_token"
      );
      occupantFcmToken = owner?.fcm_token;
    } else {
      const resident = await Resident.findById(unit.occupants.person).select(
        "fcm_token"
      );
      occupantFcmToken = resident?.fcm_token;
    }

    let notificationMessage = "reviewed";

    if (maintenance.status === MaintenanceStatus.resolved)
      notificationMessage = "resolved";

    await sendFCMNotification({
      title: "Maintenance Request Updated",
      body: `Your request for maintenance to your unit has been ${notificationMessage}`,
      token: occupantFcmToken,
    });

    res.status(200).json({
      success: true,
      message: "Maintenance request updated successfully",
      data: maintenance,
    });
  }
);

export const deleteMaintenance = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const maintenance = await Maintenance.findById(id);
    if (!maintenance) {
      res.status(404).json({
        success: false,
        message: "Maintenance request not found",
      });
      return;
    }

    await maintenance.deleteOne();

    res.status(200).json({
      success: true,
      message: "Maintenance request deleted successfully",
    });
  }
);
