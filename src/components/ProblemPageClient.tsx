"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  ExternalLink,
  FileText,
  Lightbulb,
  ListChecks,
  Play,
  RotateCcw,
  Save,
  StickyNote,
} from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/components/AuthProvider";

type LanguageId =
  | "javascript"
  | "typescript"
  | "python"
  | "java"
  | "cpp"
  | "c"
  | "csharp"
  | "go"
  | "rust";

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

const languages: { id: LanguageId; label: string }[] = [
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
  { id: "c", label: "C" },
  { id: "csharp", label: "C#" },
  { id: "go", label: "Go" },
  { id: "rust", label: "Rust" },
];

function camelCaseTitle(title: string) {
  const words = title
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/);

  if (words.length === 0) return "solve";

  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      return index === 0 ? lower : lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("");
}

function starterCode(title: string, language: LanguageId) {
  const fn = camelCaseTitle(title);

  const templates: Record<LanguageId, string> = {
    javascript: `function ${fn}(input) {\n  // Write your solution here\n  return null;\n}\n\nconsole.log(${fn}(null));`,
    typescript: `function ${fn}(input: unknown): unknown {\n  // Write your solution here\n  return null;\n}\n\nconsole.log(${fn}(null));`,
    python: `def ${fn}(input):\n    # Write your solution here\n    return None\n\nprint(${fn}(None))`,
    java: `class Solution {\n    public Object ${fn}(Object input) {\n        // Write your solution here\n        return null;\n    }\n}`,
    cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    auto ${fn}(auto input) {\n        // Write your solution here\n        return input;\n    }\n};`,
    c: `#include <stdio.h>\n\nvoid ${fn}(void) {\n    // Write your solution here\n}\n\nint main(void) {\n    ${fn}();\n    return 0;\n}`,
    csharp: `public class Solution {\n    public object ${fn}(object input) {\n        // Write your solution here\n        return null;\n    }\n}`,
    go: `package main\n\nimport "fmt"\n\nfunc ${fn}(input any) any {\n    // Write your solution here\n    return nil\n}\n\nfunc main() {\n    fmt.Println(${fn}(nil))\n}`,
    rust: `fn ${fn}(input: &str) -> String {\n    // Write your solution here\n    input.to_string()\n}\n\nfn main() {\n    println!("{}", ${fn}(""));\n}`,
  };

  return templates[language];
}

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    const formatted = line
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded bg-accent text-brand text-xs">$1</code>');

    if (!trimmed || trimmed.startsWith("```")) {
      return null;
    }

    if (
      trimmed.startsWith("def ") ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("return ") ||
      trimmed.startsWith("for ") ||
      trimmed.startsWith("if ") ||
      trimmed.startsWith("while ") ||
      trimmed.startsWith("else")
    ) {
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
  const [workspaceTab, setWorkspaceTab] = useState<"code" | "tests" | "notes">("code");
  const [language, setLanguage] = useState<LanguageId>("python");
  const [codeByLanguage, setCodeByLanguage] = useState<Record<LanguageId, string>>(() =>
    Object.fromEntries(
      languages.map((item) => [item.id, starterCode(problem.title, item.id)])
    ) as Record<LanguageId, string>
  );
  const [notes, setNotes] = useState("");
  const [bookmarked, setBookmarked] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [runState, setRunState] = useState<"idle" | "ready">("idle");

  const code = codeByLanguage[language];
  const solutionCode = useMemo(() => extractCode(problem.solution), [problem.solution]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const savedCode = window.localStorage.getItem(`code:${problem.slug}`);
      const savedNotes = window.localStorage.getItem(`notes:${problem.slug}`);
      const savedBookmark = window.localStorage.getItem(`bookmark:${problem.slug}`);
      const savedLanguage = window.localStorage.getItem(`language:${problem.slug}`) as LanguageId | null;

      if (savedCode) {
        setCodeByLanguage((current) => ({ ...current, ...JSON.parse(savedCode) }));
      }
      if (savedNotes) setNotes(savedNotes);
      if (savedBookmark) setBookmarked(savedBookmark === "true");
      if (savedLanguage && languages.some((item) => item.id === savedLanguage)) {
        setLanguage(savedLanguage);
      }
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [problem.slug]);

  useEffect(() => {
    window.localStorage.setItem(`code:${problem.slug}`, JSON.stringify(codeByLanguage));
  }, [codeByLanguage, problem.slug]);

  useEffect(() => {
    window.localStorage.setItem(`notes:${problem.slug}`, notes);
  }, [notes, problem.slug]);

  useEffect(() => {
    window.localStorage.setItem(`bookmark:${problem.slug}`, String(bookmarked));
  }, [bookmarked, problem.slug]);

  useEffect(() => {
    window.localStorage.setItem(`language:${problem.slug}`, language);
  }, [language, problem.slug]);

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

  function updateCode(value: string) {
    setCodeByLanguage((current) => ({ ...current, [language]: value }));
    setRunState("idle");
  }

  function resetCode() {
    setCodeByLanguage((current) => ({
      ...current,
      [language]: starterCode(problem.title, language),
    }));
    setRunState("idle");
  }

  function prepareRun() {
    setWorkspaceTab("tests");
    setRunState("ready");
  }

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <Link
          href={`/sheet/${problem.sheetSlug}`}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-brand transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Sheet
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBookmarked((value) => !value)}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
              bookmarked
                ? "border-brand/40 bg-brand/10 text-brand"
                : "border-border text-muted hover:text-foreground hover:bg-accent"
            }`}
          >
            <BookMarked size={16} />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </button>

          {user && (
            <button
              type="button"
              onClick={toggleSolved}
              disabled={toggling}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                solved
                  ? "bg-brand/10 text-brand border border-brand/30"
                  : "border border-border text-muted hover:border-brand/30 hover:text-brand"
              }`}
            >
              {solved ? <CheckCircle2 size={16} /> : <Circle size={16} />}
              {solved ? "Solved" : "Mark Solved"}
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.92fr)_minmax(420px,1.08fr)]">
        <section className="min-w-0">
          <div className="mb-5">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                {problem.title}
              </h1>
              <span className={`text-xs px-2 py-1 rounded-md font-medium ${difficultyClass[problem.difficulty]}`}>
                {problem.difficulty}
              </span>
            </div>
            <p className="text-sm text-muted">{problem.topic}</p>
          </div>

          <div className="flex gap-2 mb-4 border-b border-border overflow-x-auto">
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
                className={`flex shrink-0 items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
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

          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            {activeTab === "problem" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold mb-3">Problem Statement</h2>
                  {renderMarkdown(problem.statement)}
                </div>

                {problem.examples.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold mb-3">Examples</h3>
                    {problem.examples.map((ex, i) => (
                      <div key={i} className="mb-4 p-4 rounded-lg bg-accent/50 border border-border">
                        <p className="text-sm font-mono mb-1 break-words">
                          <span className="text-brand">Input:</span> {ex.input}
                        </p>
                        <p className="text-sm font-mono mb-1 break-words">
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
                      {problem.constraints.map((constraint, i) => (
                        <li key={i} className="text-sm text-muted font-mono break-words">
                          {constraint}
                        </li>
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
                <h2 className="text-lg font-semibold mb-3">Reference Solution</h2>
                <pre className="p-4 rounded-lg bg-accent/50 border border-border overflow-x-auto text-sm font-mono text-foreground leading-relaxed">
                  <code>{solutionCode}</code>
                </pre>
                {renderMarkdown(problem.solution.replace(/```[\s\S]*?```/g, ""))}
              </div>
            )}
          </div>

          {problem.videoUrl && (
            <div className="mt-5 rounded-xl overflow-hidden border border-border aspect-video bg-black">
              <iframe
                src={problem.videoUrl}
                title={`${problem.title} video solution`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-border bg-card overflow-hidden xl:sticky xl:top-20 xl:self-start">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-accent/40 px-4 py-3">
            <div className="flex gap-1">
              {(
                [
                  { id: "code", label: "Code", icon: Code2 },
                  { id: "tests", label: "Tests", icon: ListChecks },
                  { id: "notes", label: "Notes", icon: StickyNote },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWorkspaceTab(id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    workspaceTab === id
                      ? "bg-brand/10 text-brand"
                      : "text-muted hover:bg-card hover:text-foreground"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>

            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as LanguageId)}
              className="h-9 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:border-brand/50"
            >
              {languages.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {workspaceTab === "code" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <FileText size={14} />
                  main.{language === "cpp" ? "cpp" : language === "csharp" ? "cs" : language === "javascript" ? "js" : language === "typescript" ? "ts" : language}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetCode}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted hover:bg-accent hover:text-foreground transition-colors"
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={prepareRun}
                    className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-xs font-medium text-white hover:bg-brand-hover transition-colors"
                  >
                    <Play size={14} />
                    Run Samples
                  </button>
                </div>
              </div>
              <textarea
                value={code}
                onChange={(event) => updateCode(event.target.value)}
                spellCheck={false}
                className="min-h-[520px] w-full resize-y bg-[#101010] p-4 font-mono text-sm leading-6 text-foreground outline-none placeholder:text-muted"
              />
            </div>
          )}

          {workspaceTab === "tests" && (
            <div className="p-4 space-y-4">
              <div className="rounded-lg border border-border bg-accent/50 p-4">
                <h3 className="text-sm font-semibold text-foreground mb-2">Execution Status</h3>
                <p className="text-sm text-muted">
                  {runState === "ready"
                    ? "Samples are ready. Connect a sandbox judge API to execute submissions securely."
                    : "Click Run Samples from the editor to prepare the sample tests."}
                </p>
              </div>

              {problem.examples.map((example, index) => (
                <div key={index} className="rounded-lg border border-border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-sm font-semibold">Case {index + 1}</h4>
                    <span className="rounded-md bg-accent px-2 py-1 text-xs text-muted">
                      Sample
                    </span>
                  </div>
                  <p className="mb-2 break-words font-mono text-xs text-muted">
                    <span className="text-brand">Input:</span> {example.input}
                  </p>
                  <p className="break-words font-mono text-xs text-muted">
                    <span className="text-brand">Expected:</span> {example.output}
                  </p>
                </div>
              ))}
            </div>
          )}

          {workspaceTab === "notes" && (
            <div className="p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm text-muted">Private notes for this problem are saved in this browser.</p>
                <span className="inline-flex items-center gap-1 text-xs text-brand">
                  <Save size={14} />
                  Autosaved
                </span>
              </div>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Write observations, edge cases, patterns, or a revision plan..."
                className="min-h-[420px] w-full resize-y rounded-lg border border-border bg-accent/50 p-4 text-sm leading-6 text-foreground outline-none placeholder:text-muted focus:border-brand/50"
              />
            </div>
          )}
        </section>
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
