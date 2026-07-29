"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Bug,
  CheckCircle2,
  Circle,
  Clock3,
  Code2,
  ExternalLink,
  FileText,
  Lightbulb,
  ListChecks,
  Loader2,
  Play,
  RotateCcw,
  Save,
  Send,
  StickyNote,
  Terminal,
  XCircle,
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

type WorkspaceTab = "code" | "tests" | "debug" | "notes";
type RunState = "idle" | "running" | "passed" | "failed" | "unsupported";

interface TestCase {
  id: string;
  label: string;
  input: string;
  expected: string;
  source: "sample" | "custom";
}

interface TestResult extends TestCase {
  status: "pending" | "passed" | "failed" | "error";
  actual?: string;
  logs: string[];
  error?: string;
  runtimeMs?: number;
}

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

function getInputParamNames(input?: string) {
  if (!input) return ["input"];

  const names = splitTopLevel(input)
    .map((part) => part.split("=")[0]?.trim())
    .filter(Boolean)
    .map((name) => name.replace(/[^a-zA-Z0-9_$]/g, ""))
    .filter((name) => /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name));

  return names.length > 0 ? names : ["input"];
}

function starterCode(title: string, language: LanguageId, sampleInput?: string) {
  const fn = camelCaseTitle(title);
  const params = getInputParamNames(sampleInput);
  const plainParams = params.join(", ");
  const typedParams = params.map((param) => `${param}: unknown`).join(", ");
  const objectParams = params.map((param) => `Object ${param}`).join(", ");
  const anyParams = params.map((param) => `${param} any`).join(", ");
  const autoParams = params.map((param) => `auto ${param}`).join(", ");

  const templates: Record<LanguageId, string> = {
    javascript: `function ${fn}(${plainParams}) {\n  // Write your solution here\n  return null;\n}`,
    typescript: `function ${fn}(${typedParams}): unknown {\n  // Write your solution here\n  return null;\n}`,
    python: `def ${fn}(${plainParams}):\n    # Write your solution here\n    return None`,
    java: `class Solution {\n    public Object ${fn}(${objectParams}) {\n        // Write your solution here\n        return null;\n    }\n}`,
    cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    auto ${fn}(${autoParams}) {\n        // Write your solution here\n        return nullptr;\n    }\n};`,
    c: `#include <stdio.h>\n\nvoid ${fn}(void) {\n    // Write your solution here\n}\n\nint main(void) {\n    ${fn}();\n    return 0;\n}`,
    csharp: `public class Solution {\n    public object ${fn}(${params.map((param) => `object ${param}`).join(", ")}) {\n        // Write your solution here\n        return null;\n    }\n}`,
    go: `package main\n\nimport "fmt"\n\nfunc ${fn}(${anyParams}) any {\n    // Write your solution here\n    return nil\n}\n\nfunc main() {\n    fmt.Println(${fn}())\n}`,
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

function splitTopLevel(input: string) {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  let quote: string | null = null;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    const prev = input[i - 1];

    if ((char === `"` || char === "'") && prev !== "\\") {
      quote = quote === char ? null : quote || char;
    }

    if (!quote) {
      if (char === "[" || char === "{" || char === "(") depth += 1;
      if (char === "]" || char === "}" || char === ")") depth -= 1;
      if (char === "," && depth === 0) {
        parts.push(current.trim());
        current = "";
        continue;
      }
    }

    current += char;
  }

  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseValue(rawValue: string): unknown {
  const value = rawValue.trim();
  const jsonish = value
    .replace(/\bTrue\b/g, "true")
    .replace(/\bFalse\b/g, "false")
    .replace(/\bNone\b/g, "null")
    .replace(/\bnil\b/g, "null")
    .replace(/'/g, `"`);

  try {
    return JSON.parse(jsonish);
  } catch {
    const numeric = Number(value);
    if (!Number.isNaN(numeric) && value !== "") return numeric;
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  }
}

function parseInputArgs(input: string) {
  return splitTopLevel(input).map((part) => {
    const equalsIndex = part.indexOf("=");
    return parseValue(equalsIndex >= 0 ? part.slice(equalsIndex + 1) : part);
  });
}

function sameOutput(actual: string, expected: string) {
  const actualTrimmed = actual.trim();
  const expectedTrimmed = expected.trim();

  try {
    return JSON.stringify(JSON.parse(actualTrimmed)) === JSON.stringify(parseValue(expectedTrimmed));
  } catch {
    return actualTrimmed === expectedTrimmed;
  }
}

function runJavaScriptCase(source: string, functionName: string, testCase: TestCase) {
  return new Promise<TestResult>((resolve) => {
    const startedAt = performance.now();
    const workerSource = `
      self.onmessage = (event) => {
        const { source, functionName, args } = event.data;
        const logs = [];
        const format = (value) => {
          if (typeof value === "undefined") return "undefined";
          if (typeof value === "string") return value;
          try { return JSON.stringify(value); } catch { return String(value); }
        };
        const sandboxConsole = {
          log: (...values) => logs.push(values.map(format).join(" ")),
          error: (...values) => logs.push(values.map(format).join(" ")),
          warn: (...values) => logs.push(values.map(format).join(" "))
        };

        try {
          const runner = new Function("console", "args", source + "\\n; return globalThis[__name] ? globalThis[__name](...args) : eval(__name)(...args);".replaceAll("__name", JSON.stringify(functionName)));
          const value = runner(sandboxConsole, args);
          self.postMessage({ value: format(value), logs });
        } catch (error) {
          self.postMessage({ error: error instanceof Error ? error.message : String(error), logs });
        }
      };
    `;
    const worker = new Worker(URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" })));
    const timeout = window.setTimeout(() => {
      worker.terminate();
      resolve({
        ...testCase,
        status: "error",
        logs: [],
        error: "Execution timed out after 2 seconds.",
        runtimeMs: Math.round(performance.now() - startedAt),
      });
    }, 2000);

    worker.onmessage = (event: MessageEvent<{ value?: string; logs?: string[]; error?: string }>) => {
      window.clearTimeout(timeout);
      worker.terminate();

      if (event.data.error) {
        resolve({
          ...testCase,
          status: "error",
          logs: event.data.logs || [],
          error: event.data.error,
          runtimeMs: Math.round(performance.now() - startedAt),
        });
        return;
      }

      const actual = event.data.value ?? "undefined";
      resolve({
        ...testCase,
        status: sameOutput(actual, testCase.expected) ? "passed" : "failed",
        actual,
        logs: event.data.logs || [],
        runtimeMs: Math.round(performance.now() - startedAt),
      });
    };

    worker.onerror = (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      resolve({
        ...testCase,
        status: "error",
        logs: [],
        error: event.message,
        runtimeMs: Math.round(performance.now() - startedAt),
      });
    };

    worker.postMessage({
      source,
      functionName,
      args: parseInputArgs(testCase.input),
    });
  });
}

export default function ProblemPageClient({ problem }: ProblemPageProps) {
  const { user } = useAuth();
  const [solved, setSolved] = useState(problem.solved);
  const [activeTab, setActiveTab] = useState<"problem" | "approach" | "solution">("problem");
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("code");
  const [language, setLanguage] = useState<LanguageId>("javascript");
  const [codeByLanguage, setCodeByLanguage] = useState<Record<LanguageId, string>>(() =>
    Object.fromEntries(
      languages.map((item) => [item.id, starterCode(problem.title, item.id, problem.examples[0]?.input)])
    ) as Record<LanguageId, string>
  );
  const [notes, setNotes] = useState("");
  const [bookmarked, setBookmarked] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [runState, setRunState] = useState<RunState>("idle");
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [customInput, setCustomInput] = useState(problem.examples[0]?.input || "");
  const [customExpected, setCustomExpected] = useState(problem.examples[0]?.output || "");

  const code = codeByLanguage[language];
  const solutionCode = useMemo(() => extractCode(problem.solution), [problem.solution]);
  const functionName = useMemo(() => camelCaseTitle(problem.title), [problem.title]);
  const sampleTests = useMemo<TestCase[]>(
    () =>
      problem.examples.map((example, index) => ({
        id: `sample-${index}`,
        label: `Case ${index + 1}`,
        input: example.input,
        expected: example.output,
        source: "sample",
      })),
    [problem.examples]
  );

  const passedCount = testResults.filter((result) => result.status === "passed").length;
  const failedCount = testResults.filter((result) => result.status === "failed" || result.status === "error").length;
  const displayedResults: TestResult[] =
    testResults.length > 0
      ? testResults
      : sampleTests.map((test) => ({
          ...test,
          status: "pending",
          logs: [],
        }));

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
      [language]: starterCode(problem.title, language, problem.examples[0]?.input),
    }));
    setRunState("idle");
    setTestResults([]);
  }

  async function runTests(tests: TestCase[], nextTab: WorkspaceTab = "tests") {
    setWorkspaceTab("tests");
    setRunState("running");
    setTestResults(
      tests.map((test) => ({
        ...test,
        status: "pending",
        logs: [],
      }))
    );

    if (language !== "javascript") {
      setRunState("unsupported");
      setWorkspaceTab(nextTab);
      return [];
    }

    const results = await Promise.all(
      tests.map((testCase) => runJavaScriptCase(code, functionName, testCase))
    );

    setTestResults(results);
    setRunState(results.every((result) => result.status === "passed") ? "passed" : "failed");
    setWorkspaceTab(nextTab);
    return results;
  }

  function runSamples() {
    runTests(sampleTests);
  }

  function runCustomCase() {
    const customTest: TestCase = {
      id: "custom",
      label: "Custom Case",
      input: customInput,
      expected: customExpected,
      source: "custom",
    };

    runTests([customTest], "debug");
  }

  async function submitSolution() {
    const results = await runTests(sampleTests);
    if (user && results.length > 0 && results.every((result) => result.status === "passed") && !solved) {
      await toggleSolved();
    }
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
                  { id: "debug", label: "Debug", icon: Bug },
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
              onChange={(event) => {
                setLanguage(event.target.value as LanguageId);
                setRunState("idle");
                setTestResults([]);
              }}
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
                  <span className="hidden sm:inline text-muted/70">•</span>
                  <span className="hidden sm:inline text-muted/70">Expected function: {functionName}</span>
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
                    onClick={runSamples}
                    disabled={runState === "running"}
                    className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-xs font-medium text-white hover:bg-brand-hover transition-colors"
                  >
                    {runState === "running" ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                    Run
                  </button>
                  <button
                    type="button"
                    onClick={submitSolution}
                    disabled={runState === "running"}
                    className="inline-flex items-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-3 py-2 text-xs font-medium text-brand hover:bg-brand/15 transition-colors disabled:opacity-60"
                  >
                    <Send size={14} />
                    Submit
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
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-accent/50 p-4">
                  <p className="text-xs text-muted">Status</p>
                  <p className={`mt-1 text-sm font-semibold ${
                    runState === "passed"
                      ? "text-green-400"
                      : runState === "failed"
                        ? "text-red-400"
                        : runState === "running"
                          ? "text-yellow-400"
                          : "text-foreground"
                  }`}>
                    {runState === "idle" && "Not run"}
                    {runState === "running" && "Running"}
                    {runState === "passed" && "Accepted"}
                    {runState === "failed" && "Wrong Answer"}
                    {runState === "unsupported" && "Judge unavailable"}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-accent/50 p-4">
                  <p className="text-xs text-muted">Passed</p>
                  <p className="mt-1 text-sm font-semibold text-green-400">{passedCount}</p>
                </div>
                <div className="rounded-lg border border-border bg-accent/50 p-4">
                  <p className="text-xs text-muted">Failed</p>
                  <p className="mt-1 text-sm font-semibold text-red-400">{failedCount}</p>
                </div>
              </div>

              {runState === "unsupported" && (
                <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-200">
                  In-browser execution is currently enabled for JavaScript. The editor supports other languages, but they need a backend judge service to compile and run safely.
                </div>
              )}

              {displayedResults.map((result) => (
                <div key={result.id} className="rounded-lg border border-border p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-sm font-semibold">{result.label}</h4>
                    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs ${
                      result.status === "passed"
                        ? "bg-green-500/10 text-green-400"
                        : result.status === "failed" || result.status === "error"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-accent text-muted"
                    }`}>
                      {result.status === "passed" && <CheckCircle2 size={13} />}
                      {result.status === "failed" && <XCircle size={13} />}
                      {result.status === "error" && <Terminal size={13} />}
                      {result.status === "pending" && <Clock3 size={13} />}
                      {result.status === "pending" ? "Pending" : result.status}
                    </span>
                  </div>
                  <p className="mb-2 break-words font-mono text-xs text-muted">
                    <span className="text-brand">Input:</span> {result.input}
                  </p>
                  <p className="mb-2 break-words font-mono text-xs text-muted">
                    <span className="text-brand">Expected:</span> {result.expected}
                  </p>
                  {result.actual && (
                    <p className="mb-2 break-words font-mono text-xs text-muted">
                      <span className="text-brand">Your output:</span> {result.actual}
                    </p>
                  )}
                  {result.error && (
                    <p className="break-words rounded-md bg-red-500/10 p-2 font-mono text-xs text-red-300">
                      {result.error}
                    </p>
                  )}
                  {typeof result.runtimeMs === "number" && (
                    <p className="mt-2 text-xs text-muted">{result.runtimeMs} ms</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {workspaceTab === "debug" && (
            <div className="p-4 space-y-4">
              <div className="rounded-lg border border-border bg-accent/50 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-foreground">Custom Test</h3>
                  <button
                    type="button"
                    onClick={runCustomCase}
                    disabled={runState === "running"}
                    className="inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-xs font-medium text-white hover:bg-brand-hover transition-colors disabled:opacity-60"
                  >
                    {runState === "running" ? <Loader2 size={14} className="animate-spin" /> : <Bug size={14} />}
                    Debug
                  </button>
                </div>
                <label className="mb-3 block">
                  <span className="mb-1 block text-xs text-muted">Input</span>
                  <textarea
                    value={customInput}
                    onChange={(event) => setCustomInput(event.target.value)}
                    className="min-h-20 w-full resize-y rounded-lg border border-border bg-card p-3 font-mono text-xs text-foreground outline-none focus:border-brand/50"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-muted">Expected output</span>
                  <input
                    value={customExpected}
                    onChange={(event) => setCustomExpected(event.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-card px-3 font-mono text-xs text-foreground outline-none focus:border-brand/50"
                  />
                </label>
              </div>

              <div className="rounded-lg border border-border bg-[#0b0b0b] p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Terminal size={16} />
                  Console
                </div>
                {testResults.length === 0 ? (
                  <p className="text-sm text-muted">Run a sample or custom case to inspect output and logs.</p>
                ) : (
                  <div className="space-y-3">
                    {testResults.map((result) => (
                      <div key={`debug-${result.id}`} className="rounded-lg border border-border bg-card p-3">
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <p className="text-xs font-semibold text-foreground">{result.label}</p>
                          <p className="text-xs text-muted">{typeof result.runtimeMs === "number" ? `${result.runtimeMs} ms` : result.status}</p>
                        </div>
                        <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-5 text-muted">
{[
  `input: ${result.input}`,
  `expected: ${result.expected}`,
  `output: ${result.actual ?? "-"}`,
  result.logs.length > 0 ? `logs:\n${result.logs.join("\n")}` : "",
  result.error ? `error: ${result.error}` : "",
].filter(Boolean).join("\n")}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
