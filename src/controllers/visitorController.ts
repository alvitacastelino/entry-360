import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { Visitor, VisitorStatus } from "../models/Visitor";
import { Unit } from "../models/Units";
import { Types } from "mongoose";
import crypto from "crypto";
import { Owner } from "../models/Owner";
import { Resident } from "../models/Resident";
import { sendFCMNotification } from "../utils/sendFCMNotification";
import { SecurityOfficer } from "../models/SecurityOfficer";

export const createVisitor = asyncHandler(
  async (req: Request, res: Response) => {
    const { building, _id } = req.user;
    const { date, visitorName, visitorPhone, visitedFor, reason, delivery } =
      req.body;

    const unit = await Unit.findById(visitedFor);
    if (!unit)
      res.status(404).json({ success: false, message: "Unit not found" });

    const visitor = await Visitor.create({
      date,
      securityOfficer: _id,
      building,
      visitorName,
      visitorPhone,
      reason,
      visitedFor,
      delivery,
    });

    let occupantFcmToken: string | undefined;

    if (unit.occupants.role === "Owner") {
      const owner = await Owner.findById(unit.occupants.person).select(
        "fcm_token"
      );
      occupantFcmToken = owner?.fcm_token;
    } else {
      const resident = await Resident.findById(unit.occupants.person).select(
        "fcm_token"
      );
      occupantFcmToken = resident?.fcm_token;
    }

    let notificationMessage = `${visitorName} has arrived to visit ${unit.unitNumber}.`;

    if (visitor.delivery)
      notificationMessage = `A delivery has arrived at your doorstep for unit ${unit.unitNumber}.`;

    await sendFCMNotification({
      title: "New Visitor Alert",
      body: notificationMessage,
      token: occupantFcmToken,
    });

    res.status(201).json({
      success: true,
      message: "Visitor created successfully",
      data: visitor,
    });
  }
);

export const inviteVisitor = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const { date, visitorName, visitorPhone, visitedFor, qrCode, reason } =
      req.body;
    const accessCode = crypto.randomInt(100000, 999999).toString();

    const visitor = await Visitor.create({
      date,
      building,
      visitorName,
      visitorPhone,
      qrCode,
      accessCode,
      reason,
      visitedFor,
    });

    res.status(201).json({
      success: true,
      message: "Visitor created successfully",
      data: visitor,
    });
  }
);

export const verifyVisitor = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id } = req.user;
    const { qrCode, accessCode } = req.body;

    const visitor = await Visitor.findOne({
      $or: [{ qrCode }, { accessCode }],
      status: VisitorStatus.pending,
    });

    if (!visitor) {
      res.status(404).json({
        success: false,
        message: "Invalid QR Code or Access Code",
      });
      return;
    }

    visitor.status = VisitorStatus.approve;
    visitor.securityOfficer = new Types.ObjectId(_id);
    await visitor.save();

    res.status(200).json({
      success: true,
      message: "Visitor verified successfully, status updated to 'Approve'",
      data: visitor,
    });
  }
);

export const getAllVisitors = asyncHandler(
  async (req: Request, res: Response) => {
    const visitors = await Visitor.find()
      .populate("building", "name address")
      .populate("securityOfficer", "name role")
      .populate("visitedFor", "unitNumber");

    res.status(200).json({
      success: true,
      message: "Visitor fetched successfully",
      data: visitors,
    });
  }
);

export const getVisitorById = asyncHandler(
  async (req: Request, res: Response) => {
    const visitor = await Visitor.findById(req.params.id)
      .populate("building", "name address")
      .populate("securityOfficer", "name role")
      .populate("visitedFor", "unitNumber");

    if (!visitor) {
      res.status(404).json({ success: false, message: "Visitor not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Visitor fetched successfully",
      data: visitor,
    });
  }
);

export const getVisitorByUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id } = req.user;
    const { id } = req.params;
    const { status } = req.query;

    const unit = await Unit.findOne({
      _id: id,
      $or: [{ owner: _id }, { "occupants.person": _id }],
    });

    if (!unit) {
      res.status(403).json({
        success: false,
        message: "You do not have access to this unit.",
      });
      return;
    }

    const visitorFilter: any = { visitedFor: id };
    if (
      status &&
      Object.values(VisitorStatus).includes(status as VisitorStatus)
    ) {
      visitorFilter.status = status;
    }

    const visitors = await Visitor.find(visitorFilter)
      .populate("building", "name")
      .populate("securityOfficer", "name")
      .populate("visitedFor", "unitNumber")
      .sort({ visitTime: -1 });

    res.status(200).json({
      success: true,
      message: "Visitor fetched successfully",
      data: visitors,
    });
  }
);

export const getVisitorByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const visitor = await Visitor.find({ building: building })
      .populate("building", "name address")
      .populate("securityOfficer", "name role")
      .populate("visitedFor", "unitNumber");

    if (!visitor) {
      res.status(404).json({ success: false, message: "Visitor not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Visitor fetched sucessfully",
      data: visitor,
    });
  }
);

export const updateVisitor = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      visitorName,
      visitorPhone,
      accessCode,
      status,
      reason,
      visitedFor,
    } = req.body;
    const visitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      { visitorName, visitorPhone, accessCode, status, reason, visitedFor },
      { new: true, runValidators: true }
    );

    if (!visitor) {
      res.status(404).json({ success: false, message: "Visitor not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Visitor updated successfully",
      data: visitor,
    });
  }
);

export const updateStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { status } = req.body;
    const visitor = await Visitor.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!visitor) {
      res.status(404).json({ success: false, message: "Visitor not found" });
      return;
    }

    const securityOfficer = await SecurityOfficer.findById(
      visitor.securityOfficer
    ).select("fcm_token");

    const occupantFcmToken = securityOfficer.fcm_token;

    await sendFCMNotification({
      title: "Visitor Request Updated",
      body: `${visitor.visitorName}'s request to visit your unit has been reviewed.`,
      token: occupantFcmToken,
    });

    res.status(200).json({
      success: true,
      message: "Visitor status updated successfully",
      data: visitor,
    });
  }
);

export const deleteVisitor = asyncHandler(
  async (req: Request, res: Response) => {
    const visitor = await Visitor.findByIdAndDelete(req.params.id);

    if (!visitor) {
      res.status(404).json({ success: false, message: "Visitor not found" });
      return;
    }

    res
      .status(200)
      .json({ success: true, message: "Visitor deleted successfully" });
  }
);
