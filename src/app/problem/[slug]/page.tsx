import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProblemBySlug } from "@/lib/db";
import DataUnavailable from "@/components/DataUnavailable";
import ProblemPageClient from "@/components/ProblemPageClient";
import { sheetProblems } from "@/data/content";
import { makeSlug } from "../../../../scripts/seed-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  for (const [sheetSlug, problems] of Object.entries(sheetProblems)) {
    const problem = problems.find((item) => makeSlug(sheetSlug, item.title) === slug);
    if (problem) {
      return {
        title: problem.title,
        description: `${problem.difficulty} ${problem.topic} coding problem with editor, notes, examples, and solution.`,
        openGraph: {
          title: problem.title,
          description: `Practice ${problem.title} in the AlgoPrep coding workspace.`,
        },
      };
    }
  }

  return {
    title: "Problem",
    description: "Practice a coding interview problem in the AlgoPrep workspace.",
  };
}

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let problem: Awaited<ReturnType<typeof getProblemBySlug>>;

  try {
    problem = await getProblemBySlug(slug);
  } catch (error) {
    console.error("Problem page data error:", error);
    return <DataUnavailable title="Problem is temporarily unavailable" />;
  }

  if (!problem) {
    notFound();
  }

  return (
    <ProblemPageClient
      problem={{
        slug: problem.slug,
        sheetSlug: problem.sheetSlug,
        title: problem.title,
        difficulty: problem.difficulty,
        topic: problem.topic,
        statement: problem.statement,
        examples: problem.examples,
        constraints: problem.constraints,
        approach: problem.approach,
        solution: problem.solution,
        videoUrl: problem.videoUrl,
        leetcodeUrl: problem.leetcodeUrl,
        solved: problem.solved,
      }}
    />
  );
}
