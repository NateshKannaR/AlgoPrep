import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Sheet } from "@/models/Sheet";

export async function GET() {
  try {
    await connectDB();
    const sheets = await Sheet.find().sort({ category: 1, title: 1 }).lean();
    return NextResponse.json({ sheets });
  } catch (error) {
    console.error("Sheets error:", error);
    return NextResponse.json({ error: "Failed to fetch sheets" }, { status: 500 });
  }
}
