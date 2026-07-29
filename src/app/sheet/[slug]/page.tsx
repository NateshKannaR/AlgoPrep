import Link from "next/link";
import { notFound } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import SheetProblemList from "@/components/SheetProblemList";
import { getSheetWithProblems } from "@/lib/db";
import { ArrowLeft } from "lucide-react";

export default async function SheetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getSheetWithProblems(slug);

  if (!data) {
    notFound();
  }

  const { sheet, problems, solvedCount } = data;

  return (
    <AppLayout>
      <Link
        href="/home"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-brand mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Home
      </Link>

      <div className={`rounded-xl p-6 mb-8 bg-gradient-to-br ${sheet.gradient} border border-border`}>
        <div className="flex items-start gap-4">
          <span className="text-4xl">{sheet.icon}</span>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              {sheet.title}
            </h1>
            <p className="text-muted">{sheet.description}</p>
          </div>
        </div>
      </div>

      <SheetProblemList
        sheetSlug={slug}
        problems={problems.map((p) => ({
          slug: p.slug,
          title: p.title,
          difficulty: p.difficulty,
          topic: p.topic,
          order: p.order,
          solved: p.solved,
        }))}
        initialSolvedCount={solvedCount}
      />
    </AppLayout>
  );
}
