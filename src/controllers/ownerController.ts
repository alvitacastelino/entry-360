import { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import crypto from "crypto";
import { Owner } from "../models/Owner";
import { Building } from "../models/Building";
import { generateToken } from "../utils/generateToken";
import sendResetPasswordEmail from "../utils/sendResetPasswordEmail";
import bcrypt from "bcryptjs";
import { Unit } from "../models/Units";

export const getOwner = asyncHandler(async (req: Request, res: Response) => {
  const owner = await Owner.find();

  res.status(200).json({
    success: true,
    message: "Owner fetched successfully",
    data: owner,
  });
});

export const getOwnerByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;

    const owner = await Owner.find({ building });

    res.status(200).json({
      success: true,
      message: "Owner fetched successfully",
      data: owner,
    });
  }
);

export const getOwnerById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const owner = await Owner.findById(id);

    res.status(200).json({
      success: true,
      message: "Owner fetched successfully",
      data: owner,
    });
  }
);

export const createOwner = asyncHandler(async (req: Request, res: Response) => {
  const { building } = req.user;
  const { name, email, phone, password } = req.body;
  const ownerExists = await Owner.findOne({
    email,
    building,
  });

  if (ownerExists) {
    res.status(400).json({
      success: false,
      message: "Owner already exists",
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

  const owner = await Owner.create({
    name,
    email,
    phone,
    password,
    building,
  });

  await owner.save();

  res.status(201).json({
    success: true,
    message: "Owner created successfully",
    data: owner,
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, fcm_token } = req.body;
  const owner = await Owner.findOne({ email });

  if (owner && (await owner.matchPassword(password))) {
    owner.fcm_token = fcm_token;
    await owner.save();

    const units = await Unit.find({
      $or: [{ "occupants.person": owner._id }, { owner: owner._id }],
    })
      .populate("building", "name address")
      .populate("owner", "name email phone")
      .populate("occupants", "name email phone");

    res.status(200).json({
      success: true,
      data: {
        _id: owner._id,
        name: owner.name,
        email: owner.email,
        phone: owner.phone,
        role: owner.role,
        fcm_token: owner.fcm_token,
        token: generateToken(owner._id.toString(), owner.role),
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
    const owner = await Owner.findOne({ email });

    if (!owner) {
      res
        .status(404)
        .json({ success: false, message: "No owner found with that email" });
    }

    const resetToken = owner.getResetPasswordToken();
    await owner.save();

    const resetUrl = `${process.env.FRONTEND_URL}?token=${resetToken}&role=owner`;
    await sendResetPasswordEmail(owner.email, owner.name, resetUrl);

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

    const owner = await Owner.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!owner) {
      res.status(400).json({ success: false, message: "Invalid token" });
    }

    owner.password = req.body.password;
    owner.resetPasswordToken = undefined;
    owner.resetPasswordExpire = undefined;

    await owner.save();

    res
      .status(200)
      .json({ success: true, message: "Password updated successfully" });
  }
);

export const profile = asyncHandler(async (req: Request, res: Response) => {
  const { _id } = req.user;
  const owner = await Owner.findById(_id);

  if (!owner) {
    res.status(404).json({
      success: false,
      mesagge: "Owner not found",
    });
  } else {
    const units = await Unit.find({
      $or: [{ "occupants.person": owner._id }, { owner: owner._id }],
    })
      .populate("building", "name address")
      .populate("owner", "name email phone")
      .populate("occupants", "name email phone");

    res.status(200).json({
      success: true,
      message: "Owner profile fetched successfully",
      data: { owner, units },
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

    const owner = await Owner.findByIdAndUpdate(_id, updateData, {
      new: true,
    });

    if (!owner) {
      res.status(404).json({
        success: false,
        mesagge: "Owner not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Owner profile updated successfully",
        data: owner,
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

    const owner = await Owner.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!owner) {
      res.status(404).json({
        success: false,
        mesagge: "Owner not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Owner profile updated successfully",
        data: owner,
      });
    }
  }
);
