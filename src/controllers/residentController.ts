import { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { Resident } from "../models/Resident";
import crypto from "crypto";
import { generateToken } from "../utils/generateToken";
import sendResetPasswordEmail from "../utils/sendResetPasswordEmail";
import bcrypt from "bcryptjs";
import { Unit } from "../models/Units";

export const getResident = asyncHandler(async (req: Request, res: Response) => {
  const resident = await Resident.find();

  res.status(200).json({
    success: true,
    message: "Resident fetched successfully",
    data: resident,
  });
});

export const getResidentByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;

    const resident = await Resident.find({ building });

    res.status(200).json({
      success: true,
      message: "Resident fetched successfully",
      data: resident,
    });
  }
);

export const createResident = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const residentExists = await Resident.findOne({ email: req.body.email });

    if (residentExists) {
      res.status(401).json({
        success: false,
        message: "Resident already exists",
      });
      return;
    }

    const resident = new Resident({ building, ...req.body });
    await resident.save();

    res.status(201).json({
      success: true,
      message: "Resident created successfully",
      data: resident,
    });
  }
);

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, fcm_token } = req.body;
  const resident = await Resident.findOne({ email });

  if (resident && (await resident.matchPassword(password))) {
    resident.fcm_token = fcm_token;
    await resident.save();

    const units = await Unit.find({
      "occupants.person": resident._id,
    })
      .populate("building", "name address")
      .populate("owner", "name email phone");
    res.status(200).json({
      success: true,
      data: {
        _id: resident._id,
        name: resident.name,
        email: resident.email,
        phone: resident.phone,
        role: resident.role,
        fcm_token: resident.fcm_token,
        token: generateToken(resident._id.toString(), resident.role),
        units,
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
    const { email } = req.body;
    const resident = await Resident.findOne({ email });

    if (!resident) {
      res
        .status(404)
        .json({ success: false, message: "No Resident found with that email" });
    }

    const resetToken = resident.getResetPasswordToken();
    await resident.save();

    const resetUrl = `${process.env.FRONTEND_URL}?token=${resetToken}&role=resident`;
    await sendResetPasswordEmail(resident.email, resident.name, resetUrl);

    res.status(200).json({
      success: true,
      message: "Reset password link sent to your email",
    });
  }
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.body.token)
      .digest("hex");

    const resident = await Resident.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!resident) {
      res.status(400).json({ success: false, message: "Invalid token" });
    }

    resident.password = req.body.password;
    resident.resetPasswordToken = undefined;
    resident.resetPasswordExpire = undefined;

    await resident.save();

    res
      .status(200)
      .json({ success: true, message: "Password updated successfully" });
  }
);

export const profile = asyncHandler(async (req: Request, res: Response) => {
  const { _id } = req.user;
  const resident = await Resident.findById(_id);

  if (!resident) {
    res.status(404).json({
      success: false,
      mesagge: "Resident not found",
    });
  } else {
    const units = await Unit.find({
      "occupants.person": resident._id,
    })
      .populate("building", "name address")
      .populate("owner", "name email phone");
    res.status(200).json({
      success: true,
      message: "Resident profile fetched successfully",
      data: { resident, units },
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

    const resident = await Resident.findByIdAndUpdate(_id, updateData, {
      new: true,
    });

    if (!resident) {
      res.status(404).json({
        success: false,
        mesagge: "Resident not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Resident profile updated successfully",
        data: resident,
      });
    }
  }
);

export const updateProfileByAdmin = asyncHandler(
  async (req: Request, res: Response) => {
    const updateData = { ...req.body };

    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    }

    const resident = await Resident.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
      }
    );

    if (!resident) {
      res.status(404).json({
        success: false,
        mesagge: "Resident not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Resident profile updated successfully",
        data: resident,
      });
    }
  }
);

export const getResidentById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const resident = await Resident.findById(id);

    res.status(200).json({
      success: true,
      message: "Resident fetched successfully",
      data: resident,
    });
  }
);
