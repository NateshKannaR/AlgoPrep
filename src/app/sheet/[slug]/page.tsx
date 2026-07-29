import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import DataUnavailable from "@/components/DataUnavailable";
import SheetProblemList from "@/components/SheetProblemList";
import { getSheetWithProblems } from "@/lib/db";
import { sheets } from "@/data/content";
import { ArrowLeft, BarChart3, BookOpenCheck, Clock3, Target } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sheet = sheets.find((item) => item.slug === slug);
  const title = sheet?.title ?? "Sheet";
  const description = sheet?.description ?? "Practice coding interview problems.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
  };
}

export default async function SheetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: Awaited<ReturnType<typeof getSheetWithProblems>>;

  try {
    data = await getSheetWithProblems(slug);
  } catch (error) {
    console.error("Sheet page data error:", error);
    return <DataUnavailable title="Sheet is temporarily unavailable" />;
  }

  if (!data) {
    notFound();
  }

  const { sheet, problems, solvedCount } = data;
  const progressPct = problems.length > 0 ? Math.round((solvedCount / problems.length) * 100) : 0;

  return (
    <AppLayout>
      <Link
        href="/home"
        className="focusable mb-6 inline-flex items-center gap-2 rounded-lg border border-transparent px-1 py-1 text-sm text-muted transition-colors hover:text-brand"
      >
        <ArrowLeft size={16} />
        Back to Home
      </Link>

      <section className={`relative mb-8 overflow-hidden rounded-lg border border-border bg-gradient-to-br ${sheet.gradient} p-5 shadow-2xl shadow-black/20 sm:p-7`}>
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <div className="grid gap-6 lg:grid-cols-[1fr_420px] lg:items-end">
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-white/10 bg-background/45 text-2xl shadow-inner">
              {sheet.icon}
            </span>
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
                <BookOpenCheck size={14} />
                Curated practice track
              </div>
              <h1 className="text-balance text-3xl font-bold text-foreground sm:text-4xl">
                {sheet.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-base">{sheet.description}</p>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-background/45 p-4 backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Track Progress</span>
              <span className="text-sm font-semibold text-brand">{progressPct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-accent">
              <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { label: "Problems", value: problems.length, icon: Target },
                { label: "Solved", value: solvedCount, icon: BarChart3 },
                { label: "Pace", value: "Daily", icon: Clock3 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="rounded-lg border border-border bg-card/70 p-3">
                  <Icon size={15} className="mb-2 text-brand" />
                  <p className="text-sm font-semibold text-foreground">{value}</p>
                  <p className="mt-1 text-[11px] text-muted">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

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
