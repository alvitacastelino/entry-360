import mongoose, { Document, Schema, Model, Types } from "mongoose";

interface IExpense {
  title: string;
  description: string;
  amount: number;
}

interface IBuildingExpense extends Document {
  building: Types.ObjectId;
  date: Date;
  expenses: IExpense[];
  total: number;
}

const buildingExpenseSchema = new Schema<IBuildingExpense>(
  {
    building: {
      type: Schema.Types.ObjectId,
      ref: "Building",
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    expenses: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        description: {
          type: String,
          required: true,
          trim: true,
        },
        amount: {
          type: Number,
          required: true,
        },
      },
    ],
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

export const BuildingExpense: Model<IBuildingExpense> = mongoose.model(
  "BuildingExpense",
  buildingExpenseSchema
);
