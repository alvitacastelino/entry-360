import { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { SuperAdmin } from "../models/SuperAdmin";
import crypto from "crypto";
import { generateToken } from "../utils/generateToken";
import bcrypt from "bcryptjs";
import sendResetPasswordEmail from "../utils/sendResetPasswordEmail";

export const registerSuperAdmin = asyncHandler(
  async (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    const superAdminExists = await SuperAdmin.findOne({ email });

    if (superAdminExists) {
      res
        .status(400)
        .json({ success: false, message: "SuperAdmin already exists" });
      return;
    }

    const superAdmin = await SuperAdmin.create({ name, email, password });

    res.status(201).json({
      success: true,
      data: {
        _id: superAdmin._id.toString(),
        name: superAdmin.name,
        email: superAdmin.email,
        token: generateToken(superAdmin._id.toString(), "SuperAdmin"),
      },
    });
  }
);

export const loginSuperAdmin = asyncHandler(
  async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const superAdmin = await SuperAdmin.findOne({ email });
    if (superAdmin && (await superAdmin.matchPassword(password))) {
      res.status(200).json({
        success: true,
        data: {
          _id: superAdmin._id,
          name: superAdmin.name,
          email: superAdmin.email,
          role: superAdmin.role,
          token: generateToken(superAdmin._id.toString(), superAdmin.role),
        },
      });
    } else {
      res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }
  }
);

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, frontendUrl } = req.body;
    const superAdmin = await SuperAdmin.findOne({ email });

    if (!superAdmin) {
      res.status(404).json({
        success: false,
        message: "No SuperAdmin found with that email",
      });
    }

    const resetToken = superAdmin.getResetPasswordToken();
    await superAdmin.save();

    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;
    await sendResetPasswordEmail(superAdmin.email, superAdmin.name, resetUrl);
    res.status(200).json({
      suceess: true,
      message: "Reset password link sent to the email",
    });
  }
);

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const resetPasswordToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const superAdmin = await SuperAdmin.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!superAdmin) {
      res.status(400).json({ success: false, message: "Invalid token" });
      return;
    }

    superAdmin.password = req.body.password;
    superAdmin.resetPasswordToken = undefined;
    superAdmin.resetPasswordExpire = undefined;

    await superAdmin.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
      data: {
        _id: superAdmin._id,
        name: superAdmin.name,
        email: superAdmin.email,
        role: superAdmin.role,
        token: generateToken(superAdmin._id.toString(), superAdmin.role),
      },
    });
  }
);

export const profile = asyncHandler(async (req: Request, res: Response) => {
  const { _id } = req.user;
  const superAdmin = await SuperAdmin.findById(_id);
  if (!superAdmin) {
    res.status(404).json({
      success: false,
      mesagge: "Super admin not found",
    });
  } else {
    res.status(200).json({
      success: true,
      message: "Super admin profile fetched successfully",
      data: superAdmin,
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

    const superAdmin = await SuperAdmin.findByIdAndUpdate(_id, updateData, {
      new: true,
    });

    if (!superAdmin) {
      res.status(404).json({
        success: false,
        message: "Super admin not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Super admin profile updated successfully",
      data: superAdmin,
    });
  }
);
