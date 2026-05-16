import mongoose, { Document, Schema, Model, Types } from "mongoose";

interface IRent extends Document {
  unit: Types.ObjectId;
  building: Types.ObjectId;
  amount: number;
  date: Date;
  paid: boolean;
}

const rentSchema = new Schema<IRent>({
  unit: {
    type: Schema.Types.ObjectId,
    ref: "Unit",
    required: true,
  },
  building: {
    type: Schema.Types.ObjectId,
    ref: "Building",
    required: true,
  },
  amount: {
    type: Number,
    default: null,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  paid: {
    type: Boolean,
    default: false,
  },
});

export const Rent: Model<IRent> = mongoose.model("Rent", rentSchema);
