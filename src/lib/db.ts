import mongoose from "mongoose";
import { connectDB } from "./mongodb";
import { Sheet } from "@/models/Sheet";
import { Problem } from "@/models/Problem";
import { Progress } from "@/models/Progress";
import { sheets as staticSheets, sheetProblems } from "@/data/content";
import { detailedByTitle, genericProblem, makeSlug } from "../../scripts/seed-data";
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

function getStaticSheetWithProblems(slug: string) {
  const sheet = staticSheets.find((item) => item.slug === slug);
  if (!sheet) return null;

  return {
    sheet,
    problems: (sheetProblems[slug] ?? []).map((problem) => ({
      _id: `static-${slug}-${problem.id}`,
      slug: makeSlug(slug, problem.title),
      sheetSlug: slug,
      order: problem.id,
      title: problem.title,
      difficulty: problem.difficulty,
      topic: problem.topic,
      solved: false,
    })),
    solvedCount: 0,
  };
}

function getStaticProblemBySlug(slug: string) {
  for (const [sheetSlug, problems] of Object.entries(sheetProblems)) {
    const problem = problems.find((item) => makeSlug(sheetSlug, item.title) === slug);
    if (!problem) continue;

    const detail =
      detailedByTitle.get(problem.title.toLowerCase()) ||
      genericProblem(problem.title, problem.difficulty, problem.topic);

    return {
      _id: `static-${slug}`,
      slug,
      sheetSlug,
      order: problem.id,
      title: problem.title,
      difficulty: problem.difficulty,
      topic: problem.topic,
      statement: detail.statement,
      examples: serializeExamples(detail.examples),
      constraints: detail.constraints,
      approach: detail.approach,
      solution: detail.solution,
      videoUrl: detail.videoUrl,
      leetcodeUrl: detail.leetcodeUrl,
      solved: false,
    };
  }

  return null;
}

export async function getAllSheets() {
  try {
    await connectDB();
    return Sheet.find().sort({ category: 1, title: 1 }).lean();
  } catch (error) {
    console.error("Falling back to static sheets:", error);
    return staticSheets;
  }
}

export async function getSheetWithProblems(slug: string) {
  try {
    await connectDB();

    const sheet = await Sheet.findOne({ slug }).lean();
    if (!sheet) return getStaticSheetWithProblems(slug);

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
  } catch (error) {
    console.error("Falling back to static sheet data:", error);
    return getStaticSheetWithProblems(slug);
  }
}

export async function getProblemBySlug(slug: string) {
  try {
    await connectDB();
    const problem = await Problem.findOne({ slug }).lean();
    if (!problem) return getStaticProblemBySlug(slug);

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
  } catch (error) {
    console.error("Falling back to static problem data:", error);
    return getStaticProblemBySlug(slug);
  }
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
