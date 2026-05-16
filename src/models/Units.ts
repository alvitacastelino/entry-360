import mongoose, { Document, Schema, Model, Types } from "mongoose";

enum Status {
  vacant = "Vacant",
  occupied = "Occupied",
  underMaintenance = "UnderMaintenance",
}

enum Role {
  tenant = "Tenant",
  owner = "Owner",
  resident = "Resident",
}

interface IOccupant {
  role: Role;
  person: Types.ObjectId;
}

interface IUnit extends Document {
  unitNumber: string;
  building: Types.ObjectId;
  occupants: IOccupant;
  owner?: Types.ObjectId;
  rentAmount?: number;
  leaseAgreement?: string;
  leaseEndDate?: Date;
  status: Status;
}

const occupantSchema = new Schema<IOccupant>({
  role: {
    type: String,
    enum: Object.values(Role),
    required: true,
  },
  person: {
    type: Schema.Types.ObjectId,
    required: true,
    refPath: "occupants.role",
  },
});

const unitSchema = new Schema<IUnit>({
  unitNumber: {
    type: String,
    required: true,
    trim: true,
  },
  building: {
    type: Schema.Types.ObjectId,
    ref: "Building",
    required: true,
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: "Owner",
  },
  occupants: occupantSchema,
  rentAmount: {
    type: Number,
    default: null,
  },
  leaseAgreement: String,
  leaseEndDate: Date,
  status: {
    type: String,
    enum: Object.values(Status),
    default: Status.vacant,
  },
});

export const Unit: Model<IUnit> = mongoose.model("Unit", unitSchema);
