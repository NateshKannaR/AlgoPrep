"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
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

export default function SheetProblemList({
  sheetSlug,
  problems: initialProblems,
  initialSolvedCount,
}: SheetProblemListProps) {
  const { user } = useAuth();
  const [problems, setProblems] = useState(initialProblems);
  const [solvedCount, setSolvedCount] = useState(initialSolvedCount);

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
      <div className="flex items-center gap-4 mt-4 text-sm">
        <span className="text-muted">{problems.length} Problems</span>
        <span className="text-muted">•</span>
        <span className="text-brand font-medium">
          {solvedCount} / {problems.length} Solved
        </span>
      </div>

      <div className="rounded-xl border border-border overflow-hidden mt-8">
        <div className="grid grid-cols-[auto_1fr_auto_auto] gap-4 px-4 py-3 bg-accent text-xs font-medium text-muted uppercase tracking-wider border-b border-border">
          <span>Status</span>
          <span>Problem</span>
          <span className="hidden sm:block">Topic</span>
          <span>Difficulty</span>
        </div>

        {problems.map((problem, index) => (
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
            <span className="hidden sm:block text-xs text-muted">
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
