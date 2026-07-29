"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import AppLayout from "@/components/AppLayout";
import CategoryTabs from "@/components/CategoryTabs";
import SheetCard from "@/components/SheetCard";
import LoginBanner from "@/components/LoginBanner";
import { categories, sheets, Category } from "@/data/content";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  BrainCircuit,
  Code2,
  Flame,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from "lucide-react";

const quickActions = [
  { href: "/sheet/a2z-sheet", label: "Start A2Z Sheet", icon: Target },
  { href: "/sheet/blind-75", label: "Practice Blind 75", icon: ShieldCheck },
  { href: "/progress", label: "View Progress", icon: BarChart3 },
];

const learningPath = [
  { label: "Learn basics", detail: "Arrays, strings, recursion", icon: BookOpenCheck },
  { label: "Build patterns", detail: "Binary search, DP, graphs", icon: BrainCircuit },
  { label: "Interview ready", detail: "Timed practice and revision", icon: Trophy },
];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");

  const filteredSheets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return sheets.filter((sheet) => {
      const matchesCategory = activeCategory === "all" || sheet.category === activeCategory;
      const matchesQuery =
        !normalizedQuery ||
        sheet.title.toLowerCase().includes(normalizedQuery) ||
        sheet.description.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  const categoryCounts = useMemo(
    () =>
      categories.map((cat) => ({
        ...cat,
        count: sheets.filter((sheet) => sheet.category === cat.id).length,
      })),
    []
  );

  const featuredSheets = useMemo(
    () => sheets.filter((sheet) => ["a2z-sheet", "blind-75", "sde-sheet", "system-design-sheet"].includes(sheet.slug)),
    []
  );

  const groupedSheets = useMemo(() => {
    if (activeCategory !== "all") {
      return [{ label: categories.find((c) => c.id === activeCategory)?.label || "", items: filteredSheets }];
    }
    return categories.map((cat) => ({
      label: cat.label,
      items: filteredSheets.filter((s) => s.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [activeCategory, filteredSheets]);

  return (
    <AppLayout>
      <LoginBanner />

      <section className="relative mb-8 overflow-hidden rounded-lg border border-border bg-[radial-gradient(circle_at_top_left,rgba(234,118,63,0.22),transparent_34%),linear-gradient(135deg,rgba(22,22,22,0.95),rgba(11,11,11,0.96))] p-5 shadow-2xl shadow-black/25 sm:p-7 lg:p-8">
        <div className="absolute right-6 top-6 hidden h-28 w-28 rounded-full border border-brand/20 lg:block" />
        <div className="absolute right-16 top-16 hidden h-12 w-12 rounded-full border border-cyan-400/20 lg:block" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand">
              <Sparkles size={14} />
              Structured coding prep workspace
            </div>
            <h1 className="max-w-4xl text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Practice DSA with sheets, live code runs, notes, and progress in one place.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted sm:text-base">
              Pick a roadmap, solve curated problems, debug sample cases, and keep your revision loop tight with a cleaner interview prep dashboard.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/sheet/a2z-sheet"
                className="hover-lift focusable inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
              >
                <Play size={16} />
                Start Practicing
              </Link>
              <Link
                href="/progress"
                className="hover-lift focusable inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:border-brand/40 hover:text-brand"
              >
                <BarChart3 size={16} />
                Track Progress
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { label: "Learning tracks", value: sheets.length, icon: Code2 },
              { label: "Core categories", value: categories.length, icon: BrainCircuit },
              { label: "Practice mode", value: "Live", icon: Flame },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="hover-lift rounded-lg border border-white/10 bg-background/45 p-4 backdrop-blur">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-muted">{label}</span>
                  <Icon size={17} className="text-brand" />
                </div>
                <p className="text-2xl font-bold text-foreground">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mb-8 grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <div className="clean-panel rounded-lg p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Command Center</h2>
              <p className="mt-1 text-sm text-muted">Jump into the workflows you will use most.</p>
            </div>
            <div className="relative sm:w-72">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search tracks"
                className="focusable h-11 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {quickActions.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="hover-lift focusable group flex min-h-24 flex-col justify-between rounded-lg border border-border bg-accent/40 p-4 hover:border-brand/35"
              >
                <Icon size={20} className="text-brand" />
                <span className="mt-4 flex items-center justify-between gap-3 text-sm font-medium text-foreground">
                  {label}
                  <ArrowRight size={15} className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="clean-panel rounded-lg p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-foreground">Prep Path</h2>
          <div className="mt-4 space-y-3">
            {learningPath.map(({ label, detail, icon: Icon }, index) => (
              <div key={label} className="flex gap-3 rounded-lg border border-border bg-accent/30 p-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">
                  <Icon size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">{index + 1}. {label}</p>
                  <p className="mt-1 text-xs text-muted">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mb-8">
        <CategoryTabs
          categories={categoryCounts}
          active={activeCategory}
          onChange={setActiveCategory}
          totalCount={sheets.length}
        />
      </div>

      {activeCategory === "all" && !query && (
        <section className="mb-10">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Featured Tracks</h2>
              <p className="mt-1 text-sm text-muted">Start with the highest-signal learning paths.</p>
            </div>
            <Zap size={20} className="text-brand" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {featuredSheets.map((sheet) => (
              <SheetCard key={sheet.slug} sheet={sheet} />
            ))}
          </div>
        </section>
      )}

      <div className="space-y-10">
        {groupedSheets.map((group) => (
          <section key={group.label}>
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
              <h2 className="text-lg font-semibold text-foreground">{group.label}</h2>
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted">{group.items.length} items</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.items.map((sheet) => (
                <SheetCard key={sheet.slug} sheet={sheet} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {filteredSheets.length === 0 && (
        <div className="clean-panel mt-8 rounded-lg p-10 text-center">
          <Search size={34} className="mx-auto mb-3 text-muted" />
          <h2 className="text-lg font-semibold text-foreground">No tracks found</h2>
          <p className="mt-2 text-sm text-muted">Try a different search or category.</p>
        </div>
      )}
    </AppLayout>
  );
}
