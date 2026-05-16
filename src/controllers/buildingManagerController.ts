import { NextFunction, Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { Building } from "../models/Building";
import { BuildingManager } from "../models/BuildingManager";
import mongoose from "mongoose";
import crypto from "crypto";
import { generateToken } from "../utils/generateToken";
import sendResetPasswordEmail from "../utils/sendResetPasswordEmail";
import bcrypt from "bcryptjs";

export const createBuildingManager = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, email, phone, password, building } = req.body;

    const buildingManagerExists = await BuildingManager.findOne({ email });
    if (buildingManagerExists) {
      res.status(400).json({
        success: false,
        message: "Building manager already exists",
      });
      return;
    }

    // Check if building exists BEFORE creating BuildingManager
    if (building) {
      const buildingExists = await Building.findById(building);
      if (!buildingExists) {
        res.status(404).json({
          success: false,
          message: "Building not found",
        });
        return;
      }
    }

    const buildingManager = await BuildingManager.create({
      name,
      email,
      phone,
      password,
      building,
    });

    if (building) {
      const buildingDoc = await Building.findById(building);
      if (buildingDoc) {
        buildingDoc.buildingManager =
          buildingManager._id as mongoose.Types.ObjectId;
        await buildingDoc.save();
      }
    }

    res.status(201).json({
      success: true,
      message: "Building manager created successfully",
      data: {
        buildingManager,
        building: building ? await Building.findById(building) : null,
      },
    });
  }
);

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const buildingManager = await BuildingManager.findOne({ email });

  if (buildingManager && (await buildingManager.matchPassword(password))) {
    res.status(200).json({
      success: true,
      message: "Building manger logged in successfully",
      data: {
        _id: buildingManager._id,
        name: buildingManager.name,
        email: buildingManager.email,
        phone: buildingManager.phone,
        role: buildingManager.role,
        token: generateToken(
          buildingManager._id.toString(),
          buildingManager.role,
          buildingManager.building ? buildingManager.building.toString() : undefined
        ),
      },
    });
  } else {
    res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  }
});

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, role } = req.body;
    const buildingManager = await BuildingManager.findOne({ email, role });

    if (!buildingManager) {
      res.status(404).json({
        success: false,
        message: "No BuildingManager found with that email",
      });
      return;
    }

    const resetToken = buildingManager.getResetPasswordToken();
    await buildingManager.save();

    const resetUrl = `${process.env.FRONTEND_URL}/resetpassword/${resetToken}`;
    await sendResetPasswordEmail(
      buildingManager.email,
      buildingManager.name,
      resetUrl
    );
    res
      .status(200)
      .json({ success: true, message: "Password reset link sent url email" });
  }
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const buildingManager = await BuildingManager.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!buildingManager) {
      res.status(404).json({ success: false, message: "Invalid token" });
      return;
    }

    buildingManager.password = req.body.password;
    buildingManager.resetPasswordToken = undefined;
    buildingManager.resetPasswordExpire = undefined;

    await buildingManager.save();

    res.status(200).json({ message: "Password updated successfully" });
  }
);

export const profile = asyncHandler(async (req: Request, res: Response) => {
  const { _id } = req.user;
  const buildingManager = await BuildingManager.findById(_id);

  if (!buildingManager) {
    res.status(404).json({
      success: false,
      mesagge: "Building manager not found",
    });
  } else {
    res.status(200).json({
      success: true,
      message: "Building manager profile fetched successfully",
      data: buildingManager,
    });
  }
});

export const updateProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id } = req.user;

    const updateData = { ...req.body };

    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    }

    const buildingManager = await BuildingManager.findByIdAndUpdate(
      _id,
      updateData,
      { new: true }
    );

    if (!buildingManager) {
      res.status(404).json({
        success: false,
        mesagge: "Building manager not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Building manager profile updated successfully",
        data: buildingManager,
      });
    }
  }
);

export const allBuildingManager = asyncHandler(
  async (req: Request, res: Response) => {
    const buildingManager = await BuildingManager.find().populate(
      "building",
      "name"
    );

    res.status(201).json({
      success: true,
      message: "Building manager fetched successfully",
      data: buildingManager,
    });
  }
);

export const buildingManagerById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const buildingManager = await BuildingManager.findById(id);

    if (!buildingManager) {
      res.status(404).json({
        success: false,
        message: "Building manager not found",
        data: buildingManager,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Building manager fetched successfully",
      data: buildingManager,
    });
  }
);

export const deleteBuildingManager = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const buildingManager = await BuildingManager.findById(id);

    if (!buildingManager) {
      res.status(404).json({
        success: false,
        message: "Building manager not found",
        data: buildingManager,
      });
      return;
    }

    await BuildingManager.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Building manager deleted successfully",
    });
  }
);

export const updateProfileById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    }

    const buildingManager = await BuildingManager.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!buildingManager) {
      res.status(404).json({
        success: false,
        message: "Building manager not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Building manager updated successfully",
      data: buildingManager,
    });
  }
);
