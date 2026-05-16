import { Request, Response, NextFunction } from "express";
import asyncHandler from "express-async-handler";
import { SecurityOfficer } from "../models/SecurityOfficer";
import { Building } from "../models/Building";
import crypto from "crypto";
import { generateToken } from "../utils/generateToken";
import sendResetPasswordEmail from "../utils/sendResetPasswordEmail";
import bcrypt from "bcryptjs";

export const createSecurityOfficer = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const { name, email, phone, password } = req.body;
    const securityOfficerExists = await SecurityOfficer.findOne({
      email,
      building,
    });

    if (securityOfficerExists) {
      res.status(400).json({
        success: false,
        message: "Security officer already exists",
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

    const securityOfficer = await SecurityOfficer.create({
      name,
      email,
      phone,
      password,
      building,
    });

    await securityOfficer.save();

    res.status(201).json({
      success: true,
      message: "Security officer created successfully",
      data: securityOfficer,
    });
  }
);

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, fcm_token } = req.body;
  const securityOfficer = await SecurityOfficer.findOne({ email });

  if (securityOfficer && (await securityOfficer.matchPassword(password))) {
    securityOfficer.fcm_token = fcm_token;
    await securityOfficer.save();
    res.status(200).json({
      success: true,
      data: {
        _id: securityOfficer._id,
        name: securityOfficer.name,
        email: securityOfficer.email,
        phone: securityOfficer.phone,
        role: securityOfficer.role,
        fcm_token: securityOfficer.fcm_token,
        token: generateToken(
          securityOfficer._id.toString(),
          securityOfficer.role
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
    const { email } = req.body;
    const securityOfficer = await SecurityOfficer.findOne({ email });

    if (!securityOfficer) {
      res.status(404).json({
        success: false,
        message: "No SecurityOfficer found with that email",
      });
    }

    const resetToken = securityOfficer.getResetPasswordToken();
    await securityOfficer.save();

    const resetUrl = `${process.env.FRONTEND_URL}?token=${resetToken}&role=security-officer`;
    await sendResetPasswordEmail(
      securityOfficer.email,
      securityOfficer.name,
      resetUrl
    );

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

    const securityOfficer = await SecurityOfficer.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!securityOfficer) {
      res.status(400).json({ success: false, message: "Invalid token" });
    }

    securityOfficer.password = req.body.password;
    securityOfficer.resetPasswordToken = undefined;
    securityOfficer.resetPasswordExpire = undefined;

    await securityOfficer.save();

    res
      .status(200)
      .json({ success: true, message: "Password updated successfully" });
  }
);

export const profile = asyncHandler(async (req: Request, res: Response) => {
  const { _id } = req.user;
  const securityOfficer = await SecurityOfficer.findById(_id);

  if (!securityOfficer) {
    res.status(404).json({
      success: false,
      mesagge: "Security officer not found",
    });
  } else {
    res.status(200).json({
      success: true,
      message: "Security officer profile fetched successfully",
      data: securityOfficer,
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

    const securityOfficer = await SecurityOfficer.findByIdAndUpdate(
      _id,
      updateData,
      {
        new: true,
      }
    );

    if (!securityOfficer) {
      res.status(404).json({
        success: false,
        mesagge: "Security officer not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Security officer profile updated successfully",
        data: securityOfficer,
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

    const securityOfficer = await SecurityOfficer.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
      }
    );

    if (!securityOfficer) {
      res.status(404).json({
        success: false,
        mesagge: "Security officer not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Security officer profile updated successfully",
        data: securityOfficer,
      });
    }
  }
);

export const getSecurityOfficer = asyncHandler(
  async (req: Request, res: Response) => {
    const securityOfficer = await SecurityOfficer.find();

    res.status(200).json({
      success: true,
      message: "Security officer profile fetched successfully",
      data: securityOfficer,
    });
  }
);

export const getSecurityOfficerByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const securityOfficer = await SecurityOfficer.find({
      building,
    });

    res.status(200).json({
      success: true,
      message: "Security officer fetched successfully",
      data: securityOfficer,
    });
  }
);

export const getSecurityOfficerById = asyncHandler(
  async (req: Request, res: Response) => {
    const securityOfficer = await SecurityOfficer.findById(req.params.id);

    if (!securityOfficer) {
      res.status(404).json({
        success: false,
        message: "Security officer not found",
      });
    } else {
      res.status(200).json({
        success: true,
        message: "Security officer profile fetched successfully",
        data: securityOfficer,
      });
    }
  }
);
