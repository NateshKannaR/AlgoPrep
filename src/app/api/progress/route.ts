import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Progress } from "@/models/Progress";
import { Problem } from "@/models/Problem";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const progress = await Progress.find({ userId: session.userId, solved: true })
      .sort({ solvedAt: -1 })
      .lean();

    const totalProblems = await Problem.countDocuments();
    const bySheet = await Progress.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(session.userId), solved: true } },
      { $group: { _id: "$sheetSlug", count: { $sum: 1 } } },
    ]);

    return NextResponse.json({
      solvedCount: progress.length,
      totalProblems,
      bySheet: Object.fromEntries(bySheet.map((s) => [s._id, s.count])),
      recent: progress.slice(0, 10),
    });
  } catch (error) {
    console.error("Progress error:", error);
    return NextResponse.json({ error: "Failed to fetch progress" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { problemSlug, sheetSlug, solved } = await req.json();

    if (!problemSlug || !sheetSlug || typeof solved !== "boolean") {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    await connectDB();

    const progress = await Progress.findOneAndUpdate(
      { userId: session.userId, problemSlug },
      {
        userId: session.userId,
        problemSlug,
        sheetSlug,
        solved,
        solvedAt: solved ? new Date() : undefined,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}
