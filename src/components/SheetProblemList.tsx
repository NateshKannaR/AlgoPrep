"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Filter,
  Search,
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
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted">{problems.length} Problems</span>
            <span className="text-muted">•</span>
            <span className="text-brand font-medium">
              {solvedCount} / {problems.length} Solved
            </span>
            <span className="text-muted">•</span>
            <span className="text-foreground font-medium">{progressPct}% Complete</span>
          </div>
          <div className="mt-3 h-2 w-full max-w-xl rounded-full bg-accent overflow-hidden">
            <div
              className="h-full bg-brand transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "unsolved", "solved"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              className={`px-3 py-2 rounded-lg border text-xs font-medium capitalize transition-colors ${
                status === value
                  ? "border-brand/40 bg-brand/10 text-brand"
                  : "border-border text-muted hover:text-foreground hover:bg-accent"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search problems or topics"
            className="w-full h-10 rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted focus:border-brand/50"
          />
        </label>

        <label className="relative">
          <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value as DifficultyFilter)}
            className="h-10 w-full lg:w-40 rounded-lg border border-border bg-card pl-9 pr-3 text-sm outline-none focus:border-brand/50"
          >
            <option value="all">All Difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </label>

        <select
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="h-10 w-full lg:w-48 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-brand/50"
        >
          <option value="all">All Topics</option>
          {topics.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="hidden md:block rounded-xl border border-border overflow-hidden mt-4">
        <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 px-4 py-3 bg-accent text-xs font-medium text-muted uppercase tracking-wider border-b border-border">
          <span>Status</span>
          <span>Problem</span>
          <span>Topic</span>
          <span>Difficulty</span>
        </div>

        {filteredProblems.map((problem, index) => (
          <div
            key={problem.slug}
            className="grid grid-cols-[auto_1fr_auto_auto] gap-4 items-center px-4 py-3.5 border-b border-border last:border-b-0 hover:bg-accent/50 transition-colors group"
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
                className="text-sm font-medium text-foreground hover:text-brand transition-colors"
              >
                {problem.title}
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

      <div className="md:hidden mt-4 space-y-3">
        {filteredProblems.map((problem, index) => (
          <div
            key={problem.slug}
            className="rounded-xl border border-border bg-card p-4"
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
                  className="block text-sm font-semibold text-foreground hover:text-brand transition-colors"
                >
                  {problem.title}
                </Link>
                <p className="mt-1 text-xs text-muted">{problem.topic}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProblems.length === 0 && (
        <div className="mt-4 rounded-xl border border-border bg-card p-8 text-center">
          <h3 className="text-base font-semibold text-foreground mb-2">No problems found</h3>
          <p className="text-sm text-muted">
            Try changing the search text, difficulty, topic, or solved filter.
          </p>
        </div>
      )}

      {!user && (
        <div className="mt-6 p-4 rounded-xl border border-border bg-card text-center">
          <p className="text-sm text-muted mb-3">
            Sign in to track your progress and mark problems as solved
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium transition-colors"
          >
            Login to Track Progress
            <ExternalLink size={14} />
          </Link>
        </div>
      )}
    </>
  );
}
