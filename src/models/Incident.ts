import mongoose, { Document, Schema, Types } from "mongoose";

export enum IncidentStatus {
  open = "Open",
  inProgress = "InProgress",
  resolved = "Resolved",
}

export interface IIncident extends Document {
  building: Types.ObjectId;
  incidentType: string;
  description: string;
  location: string;
  severity: "Low" | "Medium" | "High";
  reportedBy: Types.ObjectId;
  relevantParties: Types.ObjectId[];
  reportedAt: Date;
  status: IncidentStatus;
}

const IncidentSchema = new Schema<IIncident>(
  {
    building: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Building",
    },
    incidentType: { type: String, required: true },
    description: { type: String, required: true },
    location: String,
    severity: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Low",
    },
    relevantParties: [{ type: mongoose.Schema.Types.ObjectId, required: true }],
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SecurityOfficer",
    },
    reportedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: Object.values(IncidentStatus),
      default: IncidentStatus.open,
    },
  },
  { timestamps: true }
);

export const Incident = mongoose.model<IIncident>("Incident", IncidentSchema);
