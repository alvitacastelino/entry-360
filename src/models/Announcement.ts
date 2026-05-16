import { Schema, model, Document, Types } from "mongoose";

interface IAnnouncement extends Document {
  title: string;
  description: string;
  building: Types.ObjectId;
  priority: "Normal" | "High" | "Critical";
  createdAt: Date;
  updatedAt: Date;
}

const announcementSchema = new Schema<IAnnouncement>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    building: {
      type: Schema.Types.ObjectId,
      ref: "Building",
      required: true,
    },
    priority: {
      type: String,
      enum: ["Normal", "High", "Critical"],
      default: "Normal",
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.methods.softDelete = async function () {
  this.isDeleted = true;
  await this.save();
};

export const Announcement = model<IAnnouncement>(
  "Announcement",
  announcementSchema
);
