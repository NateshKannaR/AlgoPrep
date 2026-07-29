import { notFound } from "next/navigation";
import { getProblemBySlug } from "@/lib/db";
import DataUnavailable from "@/components/DataUnavailable";
import ProblemPageClient from "@/components/ProblemPageClient";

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
