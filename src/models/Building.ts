import mongoose, { Document, Schema, Model } from "mongoose";

interface IBuilding extends Document {
  name: string;
  address: string;
  buildingManager: mongoose.Types.ObjectId;
  unit: Number;
  subscriptionEndDate: Date;
}

const buildingSchema = new Schema<IBuilding>({
  name: {
    type: String,
    required: [true, "Building name is required"],
  },
  address: {
    type: String,
    required: [true, "Address is required"],
  },
  buildingManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "BuildingManager",
  },
  unit: {
    type: Number,
    required: true,
  },
  subscriptionEndDate: {
    type: Date,
    required: true,
  },
});

export const Building: Model<IBuilding> = mongoose.model<IBuilding>(
  "Building",
  buildingSchema
);
