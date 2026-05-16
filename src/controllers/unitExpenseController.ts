import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { UnitExpense } from "../models/UnitExpense";
import { Building } from "../models/Building";
import { Unit } from "../models/Units";

export const createUnitExpense = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const { units, expenses } = req.body;

    if (!building || !units || !expenses) {
      res.status(400).json({
        success: false,
        message: "Building, units, and expenses are required",
      });
      return;
    }

    const buildingExists = await Building.findById(building);
    if (!buildingExists) {
      res.status(404).json({
        success: false,
        message: "Building not found",
      });
      return;
    }

    const unitsExist = await Unit.find({ _id: { $in: units } });
    if (unitsExist.length !== units.length) {
      res.status(404).json({
        success: false,
        message: "One or more units not found",
      });
      return;
    }

    const unitExpense = new UnitExpense({
      building,
      units,
      expenses,
    });

    await unitExpense.save();

    res.status(201).json({
      success: true,
      message: "Unit expense created successfully",
      data: unitExpense,
    });
  }
);

export const getAllUnitExpenses = asyncHandler(
  async (req: Request, res: Response) => {
    const unitExpenses = await UnitExpense.find();

    res.status(200).json({
      success: true,
      message: "All units expense fetched successfully",
      data: unitExpenses,
    });
  }
);

export const getUnitExpensesById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const unitExpenses = await UnitExpense.findById(id);

    res.status(200).json({
      success: true,
      message: "Units expense fetched successfully",
      data: unitExpenses,
    });
  }
);

export const getUnitExpensesByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;

    const unitExpenses = await UnitExpense.find({
      building: building,
    });

    if (!unitExpenses.length) {
      res.status(404).json({
        success: false,
        message: "No expenses found for this building",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Units expense fetched successfully",
      data: unitExpenses,
    });
  }
);

export const getUnitExpensesByUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const unitExpenses = await UnitExpense.find({
      units: id,
    });

    if (!unitExpenses.length) {
      res.status(404).json({
        success: false,
        message: "No expenses found for this unit",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Units expense fetched successfully",
      data: unitExpenses,
    });
  }
);

export const updateUnitExpense = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, description, amount } = req.body;

    const unitExpense = await UnitExpense.findById(id);

    if (!unitExpense) {
      res.status(404).json({
        success: false,
        message: "Unit expense not found",
      });
      return;
    }

    unitExpense.expenses = unitExpense.expenses.map((expense) =>
      expense._id.toString() === id ? { title, description, amount } : expense
    );

    await unitExpense.save();

    res.status(200).json({
      success: true,
      message: "Unit expense updated successfully",
      data: unitExpense,
    });
  }
);

export const deleteUnitExpense = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const unitExpense = await UnitExpense.findByIdAndDelete(id);

    if (!unitExpense) {
      res.status(404).json({
        success: false,
        message: "Unit expense not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Unit expense deleted successfully",
    });
  }
);
