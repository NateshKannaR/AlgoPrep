import mongoose, { Schema, models, model } from "mongoose";

export interface IProblem {
  _id: mongoose.Types.ObjectId;
  slug: string;
  sheetSlug: string;
  order: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  statement: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  approach: string;
  solution: string;
  videoUrl?: string;
  leetcodeUrl?: string;
}

const ProblemSchema = new Schema<IProblem>(
  {
    slug: { type: String, required: true, unique: true },
    sheetSlug: { type: String, required: true, index: true },
    order: { type: Number, required: true },
    title: { type: String, required: true },
    difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], required: true },
    topic: { type: String, required: true },
    statement: { type: String, required: true },
    examples: [
      {
        _id: false,
        input: String,
        output: String,
        explanation: String,
      },
    ],
    constraints: [String],
    approach: { type: String, required: true },
    solution: { type: String, required: true },
    videoUrl: String,
    leetcodeUrl: String,
  },
  { timestamps: true }
);

ProblemSchema.index({ sheetSlug: 1, order: 1 });

export const Problem = models.Problem || model<IProblem>("Problem", ProblemSchema);
