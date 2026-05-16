import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import { Announcement } from "../models/Announcement";
import { Resident } from "../models/Resident";
import { Owner } from "../models/Owner";
import { sendMulticastFCMNotification } from "../utils/sendFCMNotification";

export const createAnnouncement = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;

    const newAnnouncement = new Announcement({
      building,
      ...req.body,
    });

    await newAnnouncement.save();

    const resident = await Resident.find({ building: building }).select(
      "fcm_token"
    );
    const owner = await Owner.find({ building: building }).select("fcm_token");
    const receipts = [...resident, ...owner];

    await sendMulticastFCMNotification({
      title: "Announcement",
      body: newAnnouncement.description,
      tokens: receipts.map((u) => u.fcm_token).filter(Boolean),
    });

    res.status(201).json({
      success: true,
      message: "Announcement created successfully",
      data: newAnnouncement,
    });
  }
);

export const getAnnouncements = asyncHandler(
  async (req: Request, res: Response) => {
    const announcement = await Announcement.find();
    res.status(200).json({
      success: true,
      message: "All announcement fetched successfully",
      data: announcement,
    });
  }
);

export const getAnnouncementsByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const announcement = await Announcement.find({ building });
    res.status(200).json({
      success: true,
      message: "All announcement fetched successfully",
      data: announcement,
    });
  }
);

export const getAnnouncementById = asyncHandler(
  async (req: Request, res: Response) => {
    const announcementId = req.params.id;
    const announcement = await Announcement.findById(announcementId);

    if (!announcement) {
      res
        .status(404)
        .json({ success: false, message: "Announcement not found" });
      return;
    }

    res.status(200).json({ success: true, data: announcement });
  }
);

export const updateAnnouncement = asyncHandler(
  async (req: Request, res: Response) => {
    const announcementId = req.params.id;
    const updatedData = req.body;

    const updatedAnnouncement = await Announcement.findByIdAndUpdate(
      announcementId,
      updatedData,
      { new: true, runValidators: true }
    );

    if (!updatedAnnouncement) {
      res
        .status(404)
        .json({ success: false, message: "Announcement not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Announcement updated successfully",
      data: updatedAnnouncement,
    });
  }
);

export const deleteAnnouncement = asyncHandler(
  async (req: Request, res: Response) => {
    const announcementId = req.params.id;
    const deletedAnnouncement = await Announcement.findByIdAndDelete(
      announcementId
    );

    if (!deletedAnnouncement) {
      res
        .status(404)
        .json({ success: false, message: "Announcement not found" });
      return;
    }

    res
      .status(200)
      .json({ success: true, message: "Announcement deleted successfully" });
  }
);
