import { config } from "dotenv";
config({ path: ".env.local" });

import mongoose from "mongoose";
import { sheets, sheetProblems } from "../src/data/content";
import { Sheet } from "../src/models/Sheet";
import { Problem } from "../src/models/Problem";
import {
  detailedByTitle,
  genericProblem,
  makeSlug,
} from "./seed-data";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set in .env.local");
  process.exit(1);
}

async function seed() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI!);
  console.log("Connected.");

  await Promise.all([
    Sheet.deleteMany({}),
    Problem.deleteMany({}),
  ]);

  console.log("Seeding sheets...");
  await Sheet.insertMany(sheets);

  const problemsToInsert = [];

  for (const [sheetSlug, problems] of Object.entries(sheetProblems)) {
    for (const p of problems) {
      const detail =
        detailedByTitle.get(p.title.toLowerCase()) ||
        genericProblem(p.title, p.difficulty, p.topic);

      problemsToInsert.push({
        slug: makeSlug(sheetSlug, p.title),
        sheetSlug,
        order: p.id,
        title: p.title,
        difficulty: p.difficulty,
        topic: p.topic,
        statement: detail.statement,
        examples: detail.examples,
        constraints: detail.constraints,
        approach: detail.approach,
        solution: detail.solution,
        videoUrl: detail.videoUrl,
        leetcodeUrl: detail.leetcodeUrl,
      });
    }
  }

  console.log(`Seeding ${problemsToInsert.length} problems...`);
  await Problem.insertMany(problemsToInsert);

  console.log("Seed complete!");
  console.log(`  Sheets: ${sheets.length}`);
  console.log(`  Problems: ${problemsToInsert.length}`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
