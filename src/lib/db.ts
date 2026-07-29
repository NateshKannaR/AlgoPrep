import mongoose from "mongoose";
import { connectDB } from "./mongodb";
import { Sheet } from "@/models/Sheet";
import { Problem } from "@/models/Problem";
import { Progress } from "@/models/Progress";
import { getSession } from "./auth";

function serializeExamples(
  examples: { input?: string; output?: string; explanation?: string }[] = []
) {
  return examples.map((example) => ({
    input: example.input ?? "",
    output: example.output ?? "",
    ...(example.explanation ? { explanation: example.explanation } : {}),
  }));
}

export async function getAllSheets() {
  await connectDB();
  return Sheet.find().sort({ category: 1, title: 1 }).lean();
}

export async function getSheetWithProblems(slug: string) {
  await connectDB();

  const sheet = await Sheet.findOne({ slug }).lean();
  if (!sheet) return null;

  const problems = await Problem.find({ sheetSlug: slug }).sort({ order: 1 }).lean();

  const session = await getSession();
  let solvedSlugs: string[] = [];

  if (session) {
    const progress = await Progress.find({
      userId: session.userId,
      sheetSlug: slug,
      solved: true,
    }).lean();
    solvedSlugs = progress.map((p) => p.problemSlug);
  }

  return {
    sheet,
    problems: problems.map((p) => ({
      ...p,
      _id: p._id.toString(),
      solved: solvedSlugs.includes(p.slug),
    })),
    solvedCount: solvedSlugs.length,
  };
}

export async function getProblemBySlug(slug: string) {
  await connectDB();
  const problem = await Problem.findOne({ slug }).lean();
  if (!problem) return null;

  const session = await getSession();
  let solved = false;

  if (session) {
    const progress = await Progress.findOne({
      userId: session.userId,
      problemSlug: slug,
      solved: true,
    }).lean();
    solved = !!progress;
  }

  return {
    ...problem,
    _id: problem._id.toString(),
    examples: serializeExamples(problem.examples),
    solved,
  };
}

export async function getUserProgress() {
  await connectDB();
  const session = await getSession();
  if (!session) return null;

  const [solvedCount, totalProblems, bySheet] = await Promise.all([
    Progress.countDocuments({ userId: session.userId, solved: true }),
    Problem.countDocuments(),
    Progress.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(session.userId), solved: true } },
      { $group: { _id: "$sheetSlug", count: { $sum: 1 } } },
    ]),
  ]);

  return {
    solvedCount,
    totalProblems,
    bySheet: Object.fromEntries(bySheet.map((s) => [s._id, s.count])),
  };
}
