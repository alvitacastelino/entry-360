import mongoose, { Document, Schema, Model, Types } from "mongoose";

interface IExpense {
  _id?: Types.ObjectId;
  title: string;
  description: string;
  amount: number;
}

interface IUnitExpense extends Document {
  building: Types.ObjectId;
  units: Types.ObjectId[];
  date: Date;
  expenses: IExpense[];
}

const unitExpenseSchema = new Schema<IUnitExpense>(
  {
    building: {
      type: Schema.Types.ObjectId,
      ref: "Building",
      required: true,
    },
    units: [
      {
        type: Schema.Types.ObjectId,
        ref: "Unit",
        required: true,
      },
    ],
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
  },
  { timestamps: true }
);

export const UnitExpense: Model<IUnitExpense> = mongoose.model(
  "UnitExpense",
  unitExpenseSchema
);
