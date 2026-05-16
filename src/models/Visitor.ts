import mongoose, { Document, Schema, Model, Types } from "mongoose";

export enum VisitorStatus {
  pending = "Pending",
  approve = "Approve",
  deny = "Deny",
}

interface IVisitor extends Document {
  date: Date;
  visitorName: string;
  visitorPhone: string;
  accessCode: string;
  reason: string;
  delivery: boolean;
  visitTime: Date;
  building: Types.ObjectId;
  securityOfficer: Types.ObjectId;
  visitedFor: Types.ObjectId;
  status: VisitorStatus;
}

const visitorSchema = new Schema<IVisitor>({
  date: {
    type: Date,
    default: Date.now,
  },
  visitorName: {
    type: String,
    required: [true, "Visitor name is required"],
  },
  visitorPhone: {
    type: String,
    required: [true, "Phone is required"],
  },
  accessCode: String,
  reason: String,
  delivery: {
    type: Boolean,
    default: false,
  },
  building: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Building",
  },
  securityOfficer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SecurityOfficer",
  },
  visitedFor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Unit",
  },
  status: {
    type: String,
    default: VisitorStatus.pending,
    enum: Object.values(VisitorStatus),
  },
});

export const Visitor: Model<IVisitor> = mongoose.model<IVisitor>(
  "Visitor",
  visitorSchema
);
