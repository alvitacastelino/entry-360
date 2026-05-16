import { Request, Response } from "express";
import { Incident } from "../models/Incident";
import asyncHandler from "express-async-handler";

export const createIncident = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id, building } = req.user;
    const {
      incidentType,
      description,
      relevantParties,
      status,
      location,
      severity,
    } = req.body;

    const newIncident = new Incident({
      building: building,
      incidentType,
      description,
      relevantParties,
      reportedBy: _id,
      status,
      location,
      severity,
    });

    const savedIncident = await newIncident.save();

    res.status(201).json({
      success: true,
      message: "Incident fetched successfully",
      data: savedIncident,
    });
  }
);

export const getAllIncidents = asyncHandler(
  async (req: Request, res: Response) => {
    const incidents = await Incident.find()
      .populate("reportedBy", "name")
      .populate("relevantParties");

    res.status(200).json({
      success: true,
      message: "Incident fetched successfully",
      data: incidents,
    });
  }
);

export const getIncidentsByBuilding = asyncHandler(
  async (req: Request, res: Response) => {
    const { building } = req.user;
    const { status } = req.query;

    const filter: any = { building: building };
    if (status) filter.status = status;

    const incidents = await Incident.find(filter).populate(
      "reportedBy relevantParties"
    );
    res.status(200).json({
      success: true,
      message: "Incident fetched successfully",
      data: incidents,
    });
  }
);

export const getIncidentsByUnit = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.query;

    const filter: any = { unit: id };
    if (status) filter.status = status;

    const incidents = await Incident.find(filter).populate(
      "reportedBy relevantParties"
    );

    res.status(200).json({
      success: true,
      message: "Incident fetched successfully",
      data: incidents,
    });
  }
);

export const getIncidentById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const incident = await Incident.findById(id).populate(
      "reportedBy relevantParties"
    );

    if (!incident) {
      res.status(404).json({ success: false, message: "Incident not found" });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Incident fetched successfully",
      data: incident,
    });
  }
);

export const updateIncident = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const updates = req.body;

    const incident = await Incident.findByIdAndUpdate(id, updates, {
      new: true,
    }).populate("reportedBy relevantParties");
    if (!incident) {
      res.status(404).json({ success: false, message: "Incident not found" });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Incident updated successfully",
      data: incident,
    });
  }
);

export const updateIncidentStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    const incident = await Incident.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate("reportedBy relevantParties");

    if (!incident) {
      res.status(404).json({ success: false, message: "Incident not found" });
      return;
    }
    res.status(200).json({
      success: true,
      message: "Incident updated successfully",
      data: incident,
    });
  }
);

export const deleteIncident = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const incident = await Incident.findByIdAndDelete(id);

    if (!incident) {
      res.status(404).json({ success: false, message: "Incident not found" });
      return;
    }

    res
      .status(200)
      .json({ success: true, message: "Incident deleted successfully" });
  }
);

export const getIncidentsBySecurityOfficer = asyncHandler(
  async (req: Request, res: Response) => {
    const { _id } = req.user;

    const incidents = await Incident.find({ reportedBy: _id }).populate(
      "building relevantParties"
    );

    res.status(200).json({
      success: true,
      message: "Incidents fetched successfully",
      data: incidents,
    });
  }
);
