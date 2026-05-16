import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { Building } from "../models/Building";

export const createBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, address, buildingManager, unit, subscriptionEndDate } =
      req.body;

    const newBuilding = new Building({
      name,
      address,
      buildingManager,
      unit,
      subscriptionEndDate,
    });

    await newBuilding.save();

    res.status(201).json({
      success: true,
      message: "Building created successfully",
      data: newBuilding,
    });
  }
);

export const getBuildings = asyncHandler(
  async (req: Request, res: Response) => {
    const buildings = await Building.find().populate(
      "buildingManager",
      "name email phone"
    );
    res.status(200).json({
      success: true,
      message: "Building fetched successfully",
      data: buildings,
    });
  }
);

export const getBuildingById = asyncHandler(
  async (req: Request, res: Response) => {
    const buildingId = req.params.id;
    const building = await Building.findById(buildingId).populate(
      "buildingManager"
    );

    if (!building) {
      res.status(404).json({ success: false, message: "Building not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Building fetched successfully",
      data: building,
    });
  }
);

export const updateBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const buildingId = req.params.id;
    const updatedData = req.body;

    const updatedBuilding = await Building.findByIdAndUpdate(
      buildingId,
      updatedData,
      { new: true, runValidators: true }
    ).populate("buildingManager");

    if (!updatedBuilding) {
      res.status(404).json({ success: false, message: "Building not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Building updated successfully",
      data: updatedBuilding,
    });
  }
);

export const deleteBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const buildingId = req.params.id;
    const deletedBuilding = await Building.findByIdAndDelete(buildingId);

    if (!deletedBuilding) {
      res.status(404).json({ success: false, message: "Building not found" });
      return;
    }

    res
      .status(200)
      .json({ success: true, message: "Building deleted successfully" });
  }
);

export const getBuildingByManager = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const buildingExists = await Building.findById(building);

    if (!buildingExists) {
      res.status(404).json({
        success: false,
        message: "Building doesn't exists",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Building fetched successfully",
        data: buildingExists,
      });
    }
  }
);
