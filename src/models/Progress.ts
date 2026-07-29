import mongoose, { Schema, models, model } from "mongoose";

export interface IProgress {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  problemSlug: string;
  sheetSlug: string;
  solved: boolean;
  solvedAt?: Date;
}

const ProgressSchema = new Schema<IProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    problemSlug: { type: String, required: true },
    sheetSlug: { type: String, required: true },
    solved: { type: Boolean, default: false },
    solvedAt: Date,
  },
  { timestamps: true }
);

ProgressSchema.index({ userId: 1, problemSlug: 1 }, { unique: true });

export const Progress = models.Progress || model<IProgress>("Progress", ProgressSchema);
