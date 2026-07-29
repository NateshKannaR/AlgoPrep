import mongoose, { Schema, models, model } from "mongoose";

export interface ISheet {
  _id: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  description: string;
  category: string;
  buttonType: "sheet-track" | "start-learning";
  gradient: string;
  icon: string;
}

const SheetSchema = new Schema<ISheet>(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    buttonType: { type: String, enum: ["sheet-track", "start-learning"], required: true },
    gradient: { type: String, required: true },
    icon: { type: String, required: true },
  },
  { timestamps: true }
);

export const Sheet = models.Sheet || model<ISheet>("Sheet", SheetSchema);
