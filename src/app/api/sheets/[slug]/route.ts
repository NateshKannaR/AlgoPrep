import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Sheet } from "@/models/Sheet";
import { Problem } from "@/models/Problem";
import { Progress } from "@/models/Progress";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    await connectDB();

    const sheet = await Sheet.findOne({ slug }).lean();
    if (!sheet) {
      return NextResponse.json({ error: "Sheet not found" }, { status: 404 });
    }

    const problems = await Problem.find({ sheetSlug: slug }).sort({ order: 1 }).lean();

    const session = getSessionFromRequest(req);
    let solvedSlugs: string[] = [];

    if (session) {
      const progress = await Progress.find({
        userId: session.userId,
        sheetSlug: slug,
        solved: true,
      }).lean();
      solvedSlugs = progress.map((p) => p.problemSlug);
    }

    return NextResponse.json({
      sheet,
      problems: problems.map((p) => ({
        ...p,
        solved: solvedSlugs.includes(p.slug),
      })),
      solvedCount: solvedSlugs.length,
    });
  } catch (error) {
    console.error("Sheet detail error:", error);
    return NextResponse.json({ error: "Failed to fetch sheet" }, { status: 500 });
  }
}
