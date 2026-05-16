import mongoose, { Document, Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

interface IBuildingManager extends Document {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "BuildingManager";
  building: mongoose.Types.ObjectId;
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
  getResetPasswordToken(): string;
}

const buildingManagerSchema = new Schema<IBuildingManager>({
  name: {
    type: String,
    required: [true, "Name can't be empty"],
  },
  email: {
    type: String,
    required: [true, "Email can't be empty"],
    unique: true,
    trim: true,
    match: [/.+@.+\..+/, "Please enter a valid email address"],
  },
  phone: {
    type: String,
  },
  password: {
    type: String,
    required: [true, "Password can't be empty"],
  },
  building: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Building",
  },
  role: {
    type: String,
    default: "BuildingManager",
    required: true,
  },
  resetPasswordToken: { type: String, default: undefined },
  resetPasswordExpire: { type: Date, default: undefined },
});

buildingManagerSchema.pre<IBuildingManager>("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

buildingManagerSchema.methods.matchPassword = async function (
  enteredPassword: string
): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};

buildingManagerSchema.methods.getResetPasswordToken = function (): string {
  const resetToken = crypto.randomBytes(20).toString("hex");

  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

  return resetToken;
};

buildingManagerSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpire;
    return ret;
  },
});

buildingManagerSchema.set("toObject", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpire;
    return ret;
  },
});

export const BuildingManager: Model<IBuildingManager> =
  mongoose.model<IBuildingManager>("BuildingManager", buildingManagerSchema);
