import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Problem } from "@/models/Problem";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    await connectDB();

    const problem = await Problem.findOne({ slug }).lean();
    if (!problem) {
      return NextResponse.json({ error: "Problem not found" }, { status: 404 });
    }

    return NextResponse.json({ problem });
  } catch (error) {
    console.error("Problem error:", error);
    return NextResponse.json({ error: "Failed to fetch problem" }, { status: 500 });
  }
}
