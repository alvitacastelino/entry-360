import jwt from "jsonwebtoken";
import { NextFunction } from "express";
import asyncHandler from "express-async-handler";

import { Owner } from "../models/Owner";
import { Resident } from "../models/Resident";
import { SecurityOfficer } from "../models/SecurityOfficer";
import { BuildingManager } from "../models/BuildingManager";
import { SuperAdmin } from "../models/SuperAdmin";

const roleModelMap: Record<string, any> = {
  Owner: Owner,
  Resident: Resident,
  SecurityOfficer: SecurityOfficer,
  BuildingManager: BuildingManager,
  SuperAdmin: SuperAdmin,
};

export const protect = asyncHandler(
  async (req: any, res: any, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      res
        .status(401)
        .json({ success: false, message: "Not authorized, no token" });
      return;
    }

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET);

    const Model = roleModelMap[decoded?.role];

    if (!Model) {
      return res.status(401).json({ success: false, message: "Invalid role" });
    }

    const user = await Model.findById(decoded._id).select("-password");

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found" });
    }

    req.user = user;
    next();
  }
);
