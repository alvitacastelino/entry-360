import { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { Unit } from "../models/Units";

export const createUnit = asyncHandler(async (req: Request, res: Response) => {
  const { building } = req.user;

  const existingUnit = await Unit.findOne({
    unitNumber: req.body.unitNumber,
    building,
  });

  if (existingUnit) {
    res.status(400).json({
      success: false,
      message: "Unit already exists in this building",
    });
    return;
  }

  const unit = await Unit.create({ building, ...req.body });

  res.status(201).json({
    success: true,
    message: "Unit created successfully",
    data: unit,
  });
});

export const allUnits = asyncHandler(async (req: Request, res: Response) => {
  const units = await Unit.find()
    .populate("building", "name address")
    .populate("occupants.person", "name email role")
    .populate("owner", "name email");

  if (units.length > 0) {
    res.status(200).json({
      success: true,
      message: "All units fetched successfully",
      data: units,
    });
  } else {
    res.status(404).json({
      success: false,
      message: "No units found",
    });
  }
});

export const unitById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const unit = await Unit.findById(id).populate("building owner");

  if (!unit) {
    res.status(404).json({
      success: false,
      message: "Unit not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Unit fetched successfully",
    data: unit,
  });
});

export const updateUnit = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { role, _id } = req.user;
  const updates = req.body;

  const unit = await Unit.findById(id).populate("building owner");

  if (!unit) {
    res.status(404).json({
      success: false,
      message: "Unit not found",
    });
    return;
  }

  if (role === "Owner") {
    if (!unit.owner) {
      res.status(403).json({
        success: false,
        message: "This unit doesn't have an owner, unauthorized access",
      });
      return;
    }

    if (unit.owner._id.toString() !== _id.toString()) {
      res.status(403).json({
        success: false,
        message: "Unauthorized: You do not have permission to update this unit",
      });
      return;
    }
  }

  const updatedUnit = await Unit.findByIdAndUpdate(id, updates, {
    new: true,
  }).populate("building");

  res.status(200).json({
    success: true,
    message: "Unit updated successfully",
    data: updatedUnit,
  });
});

export const unitsByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;

    const units = await Unit.find({ building })
      .populate("owner", "name email phone")
      .populate("occupants.person", "name email phone");

    if (!units.length) {
      res.status(404).json({
        success: false,
        message: "No units found for this building",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Units fetched successfully",
      data: units,
    });
  }
);

export const getUnitsByUser = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id, role } = req.user;

    let units;

    if (role === "Owner") {
      units = await Unit.find({ owner: _id }).populate(
        "building occupants.person"
      );
    } else if (role === "Resident") {
      units = await Unit.find({ "occupants.person": _id }).populate(
        "building occupants.person"
      );
    } else {
      res.status(403).json({
        success: false,
        message: "Unauthorized: User role not permitted to access units",
      });
      return;
    }

    if (!units || units.length === 0) {
      res.status(404).json({
        success: false,
        message: "No units found for the user",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Units fetched successfully",
      data: units,
    });
  }
);
