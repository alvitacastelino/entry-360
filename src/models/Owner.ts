import mongoose, { Document, Schema, Model, Types } from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

interface IOwner extends Document {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "Owner";
  building: Types.ObjectId;
  fcm_token: string;
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
  getResetPasswordToken(): string;
}

const ownerSchema = new Schema<IOwner>({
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
    required: [true, "Phone can't be empty"],
  },
  password: {
    type: String,
    required: [true, "Password can't be empty"],
  },
  building: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Building",
    required: [true, "Building reference is required"],
  },
  role: {
    type: String,
    default: "Owner",
    required: true,
  },
  fcm_token: String,
  resetPasswordToken: { type: String, default: undefined },
  resetPasswordExpire: { type: Date, default: undefined },
});

ownerSchema.pre<IOwner>("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

ownerSchema.methods.matchPassword = async function (
  enteredPassword: string
): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};

ownerSchema.methods.getResetPasswordToken = function (): string {
  const resetToken = crypto.randomBytes(20).toString("hex");

  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);

  return resetToken;
};

ownerSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpire;
    return ret;
  },
});

ownerSchema.set("toObject", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpire;
    return ret;
  },
});

export const Owner: Model<IOwner> = mongoose.model<IOwner>(
  "Owner",
  ownerSchema
);
