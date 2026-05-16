import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { BuildingExpense } from "../models/BuildingExpense";

export const createBuildingExpense = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const { date, expenses, total } = req.body;

    const buildingExpense = new BuildingExpense({
      building,
      date,
      expenses,
      total,
    });

    const createdExpense = await buildingExpense.save();

    res.status(201).json({
      success: true,
      message: "Building expense created successfully",
      data: createdExpense,
    });
  }
);

export const getAllBuildingExpenses = asyncHandler(
  async (_req: Request, res: Response) => {
    const buildingExpenses = await BuildingExpense.find().populate("building");

    res.status(200).json({
      success: true,
      message: "Building expense fetched successfully",
      data: buildingExpenses,
    });
  }
);

export const getBuildingExpensesByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;

    const buildingExpenses = await BuildingExpense.find({
      building: building,
    });

    if (!buildingExpenses.length) {
      res.status(404).json({
        success: false,
        message: "No expenses found for this building",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Building expense fetched successfully",
      data: buildingExpenses,
    });
  }
);

export const getBuildingExpenseById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const buildingExpense = await BuildingExpense.findById(id);

    if (!buildingExpense) {
      res.status(404).json({
        success: false,
        message: "Building expense not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Building expense fetched successfully",
      data: buildingExpense,
    });
  }
);

export const updateBuildingExpense = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const updatedData = req.body;

    const buildingExpense = await BuildingExpense.findByIdAndUpdate(
      id,
      updatedData,
      { new: true, runValidators: true }
    );

    if (!buildingExpense) {
      res.status(404).json({
        success: false,
        message: "Building expense not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Building expense updated successfully",
      data: buildingExpense,
    });
  }
);

export const deleteBuildingExpense = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const buildingExpense = await BuildingExpense.findById(id);

    if (!buildingExpense) {
      res.status(404).json({
        success: false,
        message: "Building expense not found",
      });
      return;
    }

    await buildingExpense.deleteOne();

    res.status(200).json({
      success: true,
      message: "Building expense deleted successfully",
    });
  }
);
