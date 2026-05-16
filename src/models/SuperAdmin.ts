import mongoose, { Document, Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

export interface ISuperAdmin extends Document {
  name: string;
  email: string;
  password: string;
  role: "SuperAdmin";
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  matchPassword(enteredPassword: string): Promise<boolean>;
  getResetPasswordToken(): string;
}

const superAdminSchema = new Schema<ISuperAdmin>({
  name: { type: String, required: [true, "Name can't be empty"] },
  email: {
    type: String,
    required: [true, "Email can't be empty"],
    unique: true,
    trim: true,
  },
  password: { type: String, required: [true, "Password can't be empty"] },
  role: { type: String, required: true, default: "SuperAdmin" },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
});

superAdminSchema.pre<ISuperAdmin>("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

superAdminSchema.methods.matchPassword = async function (
  enteredPassword: string
): Promise<boolean> {
  return await bcrypt.compare(enteredPassword, this.password);
};

superAdminSchema.methods.getResetPasswordToken = function (): string {
  const resetToken = crypto.randomBytes(20).toString("hex");
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
  return resetToken;
};

superAdminSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpire;
    return ret;
  },
});

superAdminSchema.set("toObject", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpire;
    return ret;
  },
});

export const SuperAdmin: Model<ISuperAdmin> = mongoose.model<ISuperAdmin>(
  "SuperAdmin",
  superAdminSchema
);
