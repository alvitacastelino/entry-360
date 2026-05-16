import mongoose, { Document, Schema, Types } from "mongoose";

export enum MaintenanceStatus {
  open = "Open",
  inProgress = "InProgress",
  resolved = "Resolved",
}

export interface IMaintenance extends Document {
  date: Date;
  description: string;
  priority: "Low" | "Medium" | "High";
  image: string;
  status: MaintenanceStatus;
  assignedTo: Types.ObjectId;
  building: Types.ObjectId;
}

const MaintenanceSchema = new Schema<IMaintenance>({
  date: { type: Date, required: true },
  description: { type: String, required: true },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Low",
  },
  image: String,
  status: {
    type: String,
    enum: Object.values(MaintenanceStatus),
    default: MaintenanceStatus.open,
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Unit" },
  building: { type: mongoose.Schema.Types.ObjectId, ref: "Building" },
});

export const Maintenance = mongoose.model<IMaintenance>(
  "Maintenance",
  MaintenanceSchema
);
