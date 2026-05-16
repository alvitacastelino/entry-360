import { Unit } from "../models/Units";
import { Rent } from "../models/Rent";
import mongoose from "mongoose";

export async function generateMonthlyRents() {
  const units = await Unit.find({
    rentAmount: { $ne: null },
  }).select("_id building rentAmount");

  if (units.length === 0) return 0;

  const now = new Date();
  const docs = units.map((u) => ({
    unit: u._id,
    building: u.building,
    amount: u.rentAmount,
    date: new Date(now.getFullYear(), now.getMonth(), 1),
    paid: false,
  }));

  const result = await Rent.insertMany(docs, { ordered: false });
  return result.length;
}
