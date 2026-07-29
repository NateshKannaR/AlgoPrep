import { notFound } from "next/navigation";
import { getProblemBySlug } from "@/lib/db";
import ProblemPageClient from "@/components/ProblemPageClient";

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = await getProblemBySlug(slug);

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
