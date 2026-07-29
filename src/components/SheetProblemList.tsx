"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Filter,
  ListFilter,
  Search,
  Sparkles,
} from "lucide-react";
import { useAuth } from "./AuthProvider";

interface Problem {
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  order: number;
  solved?: boolean;
}

interface SheetProblemListProps {
  sheetSlug: string;
  problems: Problem[];
  initialSolvedCount: number;
}

const difficultyClass = {
  Easy: "difficulty-easy",
  Medium: "difficulty-medium",
  Hard: "difficulty-hard",
};

type DifficultyFilter = "all" | Problem["difficulty"];
type StatusFilter = "all" | "solved" | "unsolved";

export default function SheetProblemList({
  sheetSlug,
  problems: initialProblems,
  initialSolvedCount,
}: SheetProblemListProps) {
  const { user } = useAuth();
  const [problems, setProblems] = useState(initialProblems);
  const [solvedCount, setSolvedCount] = useState(initialSolvedCount);
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");
  const [topic, setTopic] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  const topics = useMemo(
    () => Array.from(new Set(problems.map((p) => p.topic))).sort(),
    [problems]
  );

  const filteredProblems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return problems.filter((problem) => {
      const matchesQuery =
        !normalizedQuery ||
        problem.title.toLowerCase().includes(normalizedQuery) ||
        problem.topic.toLowerCase().includes(normalizedQuery);
      const matchesDifficulty =
        difficulty === "all" || problem.difficulty === difficulty;
      const matchesTopic = topic === "all" || problem.topic === topic;
      const matchesStatus =
        status === "all" ||
        (status === "solved" ? problem.solved : !problem.solved);

      return matchesQuery && matchesDifficulty && matchesTopic && matchesStatus;
    });
  }, [difficulty, problems, query, status, topic]);

  const progressPct =
    problems.length > 0 ? Math.round((solvedCount / problems.length) * 100) : 0;

  async function toggleSolved(problemSlug: string, current: boolean) {
    if (!user) return;

    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        problemSlug,
        sheetSlug,
        solved: !current,
      }),
    });

    if (res.ok) {
      setProblems((prev) =>
        prev.map((p) =>
          p.slug === problemSlug ? { ...p, solved: !current } : p
        )
      );
      setSolvedCount((c) => (current ? c - 1 : c + 1));
    }
  }

  return (
    <>
      <div className="clean-panel rounded-lg p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-muted">{problems.length} Problems</span>
              <span className="text-muted">•</span>
              <span className="font-medium text-brand">
              {solvedCount} / {problems.length} Solved
              </span>
              <span className="text-muted">•</span>
              <span className="font-medium text-foreground">{progressPct}% Complete</span>
            </div>
            <div className="mt-3 h-2 w-full max-w-2xl overflow-hidden rounded-full bg-accent">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand via-yellow-400 to-emerald-400 transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background/45 p-1">
            {(["all", "unsolved", "solved"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={`focusable min-h-9 rounded-md border px-3 py-2 text-xs font-medium capitalize transition-all ${
                  status === value
                    ? "border-brand/30 bg-brand/10 text-brand"
                    : "border-transparent text-muted hover:bg-accent hover:text-foreground"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
          <label className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search problems or topics"
              className="focusable h-11 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none placeholder:text-muted"
            />
          </label>

          <label className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value as DifficultyFilter)}
              className="focusable h-11 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none lg:w-44"
            >
              <option value="all">All Difficulty</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </label>

          <label className="relative">
          <ListFilter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <select
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className="focusable h-11 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none lg:w-52"
          >
            <option value="all">All Topics</option>
            {topics.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
      </div>

      <div className="mt-4 hidden overflow-hidden rounded-lg border border-border bg-card md:block">
        <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 border-b border-border bg-accent/70 px-4 py-3 text-xs font-medium uppercase tracking-wider text-muted">
          <span>Status</span>
          <span>Problem</span>
          <span>Topic</span>
          <span>Difficulty</span>
        </div>

        {filteredProblems.map((problem, index) => (
          <div
            key={problem.slug}
            className="group grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 border-b border-border px-4 py-3.5 transition-all last:border-b-0 hover:bg-accent/50"
          >
            <button
              type="button"
              onClick={() => toggleSolved(problem.slug, !!problem.solved)}
              disabled={!user}
              className={user ? "cursor-pointer" : "cursor-default"}
              title={user ? "Toggle solved" : "Login to track progress"}
            >
              {problem.solved ? (
                <CheckCircle2 size={18} className="text-brand" />
              ) : (
                <>
                  <Circle size={18} className="text-muted group-hover:hidden" />
                  <CheckCircle2
                    size={18}
                    className="hidden group-hover:block text-brand/50"
                  />
                </>
              )}
            </button>
            <div>
              <span className="text-sm text-muted mr-3">{index + 1}.</span>
              <Link
                href={`/problem/${problem.slug}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-brand"
              >
                {problem.title}
                <ArrowRight size={13} className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
              </Link>
            </div>
            <span className="text-xs text-muted">
              {problem.topic}
            </span>
            <span
              className={`text-xs px-2 py-1 rounded-md font-medium ${difficultyClass[problem.difficulty]}`}
            >
              {problem.difficulty}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-3 md:hidden">
        {filteredProblems.map((problem, index) => (
          <div
            key={problem.slug}
            className="hover-lift rounded-lg border border-border bg-card p-4"
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => toggleSolved(problem.slug, !!problem.solved)}
                disabled={!user}
                className={user ? "cursor-pointer pt-0.5" : "cursor-default pt-0.5"}
                title={user ? "Toggle solved" : "Login to track progress"}
              >
                {problem.solved ? (
                  <CheckCircle2 size={20} className="text-brand" />
                ) : (
                  <Circle size={20} className="text-muted" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xs text-muted">#{index + 1}</span>
                  <span className={`text-xs px-2 py-1 rounded-md font-medium ${difficultyClass[problem.difficulty]}`}>
                    {problem.difficulty}
                  </span>
                </div>
                <Link
                  href={`/problem/${problem.slug}`}
                  className="flex items-center justify-between gap-3 text-sm font-semibold text-foreground transition-colors hover:text-brand"
                >
                  {problem.title}
                  <ArrowRight size={15} className="shrink-0 text-muted" />
                </Link>
                <p className="mt-1 text-xs text-muted">{problem.topic}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProblems.length === 0 && (
        <div className="clean-panel mt-4 rounded-lg p-8 text-center">
          <Sparkles size={32} className="mx-auto mb-3 text-muted" />
          <h3 className="text-base font-semibold text-foreground mb-2">No problems found</h3>
          <p className="text-sm text-muted">
            Try changing the search text, difficulty, topic, or solved filter.
          </p>
        </div>
      )}

      {!user && (
        <div className="clean-panel mt-6 rounded-lg p-5 text-center">
          <p className="text-sm text-muted mb-3">
            Sign in to track your progress and mark problems as solved
          </p>
          <Link
            href="/login"
            className="hover-lift focusable inline-flex items-center gap-2 rounded-lg border border-brand bg-brand px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
          >
            Login to Track Progress
            <ExternalLink size={14} />
          </Link>
        </div>
      )}
    </>
  );
}
