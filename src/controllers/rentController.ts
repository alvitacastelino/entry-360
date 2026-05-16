import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { Rent } from "../models/Rent";

export const createRent = asyncHandler(async (req: Request, res: Response) => {
  const { building } = req.user;

  const rent = await Rent.create({ building, ...req.body });

  res.status(201).json({
    success: true,
    message: "Rent payed successfully",
    data: rent,
  });
});

export const getAllRent = asyncHandler(async (req: Request, res: Response) => {
  const rent = await Rent.find();

  res.status(201).json({
    success: true,
    message: "Rent fetched successfully",
    data: rent,
  });
});

export const getRentByUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const rent = await Rent.find({ unit: req.params.id });

    res.status(201).json({
      success: true,
      message: "Rent fetched successfully",
      data: rent,
    });
  }
);

export const getRentById = asyncHandler(async (req: Request, res: Response) => {
  const rent = await Rent.findById(req.params.id);

  if (!rent) {
    res.status(404).json({
      success: false,
      message: "Rent not found",
    });
    return;
  }

  res.status(201).json({
    success: true,
    message: "Rent fetched successfully",
    data: rent,
  });
});

export const getPendingRent = asyncHandler(
  async (req: Request, res: Response) => {
    const pendingRent = await Rent.find({ paid: false, unit: req.params.id });

    res.status(200).json({
      success: true,
      message: "Pending rent fetched successfully",
      data: pendingRent,
    });
  }
);

export const updateRent = asyncHandler(async (req: Request, res: Response) => {
  const rent = await Rent.findByIdAndDelete(req.params.id);

  if (!rent) {
    res.status(404).json({
      success: false,
      message: "Rent not found",
    });
    return;
  }

  res.status(201).json({
    success: true,
    message: "Rent fetched successfully",
    data: rent,
  });
});

export const deleteRent = asyncHandler(async (req: Request, res: Response) => {
  const rent = await Rent.findByIdAndDelete(req.params.id);

  if (!rent) {
    res.status(404).json({
      success: false,
      message: "Rent not found",
    });
    return;
  }

  res.status(201).json({
    success: true,
    message: "Rent fetched successfully",
    data: rent,
  });
});
