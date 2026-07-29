"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ExternalLink,
  Play,
  BookOpen,
  Lightbulb,
} from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/components/AuthProvider";

interface ProblemPageProps {
  problem: {
    slug: string;
    sheetSlug: string;
    title: string;
    difficulty: "Easy" | "Medium" | "Hard";
    topic: string;
    statement: string;
    examples: { input: string; output: string; explanation?: string }[];
    constraints: string[];
    approach: string;
    solution: string;
    videoUrl?: string;
    leetcodeUrl?: string;
    solved: boolean;
  };
}

const difficultyClass = {
  Easy: "difficulty-easy",
  Medium: "difficulty-medium",
  Hard: "difficulty-hard",
};

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const formatted = line
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-accent text-brand text-xs">$1</code>');

    if (line.startsWith("```")) {
      return null;
    }

    if (line.trim().startsWith("def ") || line.trim().startsWith("#") || line.trim().startsWith("    ") || line.trim().startsWith("return ") || line.trim().startsWith("for ") || line.trim().startsWith("if ") || line.trim().startsWith("while ") || line.trim().startsWith("else") || line.trim().startsWith("    ")) {
      return null;
    }

    return (
      <p
        key={i}
        className="text-sm text-muted leading-relaxed mb-2"
        dangerouslySetInnerHTML={{ __html: formatted }}
      />
    );
  });
}

function extractCode(solution: string): string {
  const match = solution.match(/```[\w]*\n([\s\S]*?)```/);
  return match ? match[1].trim() : solution;
}

export default function ProblemPageClient({ problem }: ProblemPageProps) {
  const { user } = useAuth();
  const [solved, setSolved] = useState(problem.solved);
  const [activeTab, setActiveTab] = useState<"problem" | "approach" | "solution">("problem");
  const [toggling, setToggling] = useState(false);

  async function toggleSolved() {
    if (!user) return;
    setToggling(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug: problem.slug,
          sheetSlug: problem.sheetSlug,
          solved: !solved,
        }),
      });
      if (res.ok) setSolved(!solved);
    } finally {
      setToggling(false);
    }
  }

  const code = extractCode(problem.solution);

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <Link
          href={`/sheet/${problem.sheetSlug}`}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-brand transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Sheet
        </Link>

        {user && (
          <button
            type="button"
            onClick={toggleSolved}
            disabled={toggling}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              solved
                ? "bg-brand/10 text-brand border border-brand/30"
                : "border border-border text-muted hover:border-brand/30 hover:text-brand"
            }`}
          >
            {solved ? <CheckCircle2 size={16} /> : <Circle size={16} />}
            {solved ? "Solved" : "Mark as Solved"}
          </button>
        )}
      </div>

      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {problem.title}
          </h1>
          <span className={`text-xs px-2 py-1 rounded-md font-medium ${difficultyClass[problem.difficulty]}`}>
            {problem.difficulty}
          </span>
        </div>
        <p className="text-sm text-muted">{problem.topic}</p>
      </div>

      {problem.videoUrl && (
        <div className="mb-8 rounded-xl overflow-hidden border border-border aspect-video bg-black">
          <iframe
            src={problem.videoUrl}
            title={`${problem.title} video solution`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      <div className="flex gap-2 mb-6 border-b border-border">
        {(
          [
            { id: "problem", label: "Problem", icon: BookOpen },
            { id: "approach", label: "Approach", icon: Lightbulb },
            { id: "solution", label: "Solution", icon: Play },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === id
                ? "border-brand text-brand"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        {activeTab === "problem" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-3">Problem Statement</h2>
              <div className="prose prose-invert max-w-none">
                {renderMarkdown(problem.statement)}
              </div>
            </div>

            {problem.examples.length > 0 && (
              <div>
                <h3 className="text-base font-semibold mb-3">Examples</h3>
                {problem.examples.map((ex, i) => (
                  <div key={i} className="mb-4 p-4 rounded-lg bg-accent/50 border border-border">
                    <p className="text-sm font-mono mb-1">
                      <span className="text-brand">Input:</span> {ex.input}
                    </p>
                    <p className="text-sm font-mono mb-1">
                      <span className="text-brand">Output:</span> {ex.output}
                    </p>
                    {ex.explanation && (
                      <p className="text-sm text-muted mt-2">{ex.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {problem.constraints.length > 0 && (
              <div>
                <h3 className="text-base font-semibold mb-3">Constraints</h3>
                <ul className="list-disc list-inside space-y-1">
                  {problem.constraints.map((c, i) => (
                    <li key={i} className="text-sm text-muted font-mono">{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === "approach" && (
          <div>
            <h2 className="text-lg font-semibold mb-3">Approach</h2>
            {renderMarkdown(problem.approach)}
          </div>
        )}

        {activeTab === "solution" && (
          <div>
            <h2 className="text-lg font-semibold mb-3">Solution</h2>
            <pre className="p-4 rounded-lg bg-accent/50 border border-border overflow-x-auto text-sm font-mono text-foreground leading-relaxed">
              <code>{code}</code>
            </pre>
            {renderMarkdown(problem.solution.replace(/```[\s\S]*?```/g, ""))}
          </div>
        )}
      </div>

      {problem.leetcodeUrl && (
        <div className="mt-6 text-center">
          <a
            href={problem.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-brand hover:underline"
          >
            Practice on LeetCode
            <ExternalLink size={14} />
          </a>
        </div>
      )}
    </AppLayout>
  );
}
