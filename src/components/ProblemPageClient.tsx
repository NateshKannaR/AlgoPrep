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
  Sparkles,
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

type WorkspaceTab = "code" | "tests" | "debug" | "notes" | "ai";
type RunState = "idle" | "running" | "passed" | "failed" | "error";
type JudgeMode = "function" | "stdin" | null;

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

function usesFunctionMode(language: LanguageId) {
  return language === "javascript" || language === "typescript" || language === "python";
}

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
  const anyParams = params.map((param) => `${param} any`).join(", ");

  const templates: Record<LanguageId, string> = {
    javascript: `function ${fn}(${plainParams}) {\n  // Write your solution here\n  return null;\n}`,
    typescript: `function ${fn}(${typedParams}): unknown {\n  // Write your solution here\n  return null;\n}`,
    python: `def ${fn}(${plainParams}):\n    # Write your solution here\n    return None`,
    java: `import java.io.*;\n\nclass Main {\n    public static void main(String[] args) throws Exception {\n        String input = new String(System.in.readAllBytes()).trim();\n        // stdin is a JSON array of arguments, for example: [[2,7,11,15],9]\n        // Parse input, solve the problem, and print only the final answer.\n        System.out.println(input);\n    }\n}`,
    cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    string input((istreambuf_iterator<char>(cin)), istreambuf_iterator<char>());\n    // stdin is a JSON array of arguments, for example: [[2,7,11,15],9]\n    // Parse input, solve the problem, and print only the final answer.\n    cout << input << "\\n";\n    return 0;\n}`,
    c: `#include <stdio.h>\n\nint main(void) {\n    // stdin is a JSON array of arguments, for example: [[2,7,11,15],9]\n    // Parse input, solve the problem, and print only the final answer.\n    char buffer[4096];\n    while (fgets(buffer, sizeof(buffer), stdin)) {\n        printf("%s", buffer);\n    }\n    return 0;\n}`,
    csharp: `using System;\n\npublic class Program {\n    public static void Main() {\n        string input = Console.In.ReadToEnd().Trim();\n        // stdin is a JSON array of arguments, for example: [[2,7,11,15],9]\n        // Parse input, solve the problem, and print only the final answer.\n        Console.WriteLine(input);\n    }\n}`,
    go: `package main\n\nimport (\n    "fmt"\n    "io"\n    "os"\n)\n\nfunc ${fn}(${anyParams}) any {\n    // Write your solution here\n    return nil\n}\n\nfunc main() {\n    input, _ := io.ReadAll(os.Stdin)\n    // stdin is a JSON array of arguments, for example: [[2,7,11,15],9]\n    // Parse input, solve the problem, and print only the final answer.\n    fmt.Println(string(input))\n}`,
    rust: `use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    // stdin is a JSON array of arguments, for example: [[2,7,11,15],9]\n    // Parse input, solve the problem, and print only the final answer.\n    println!("{}", input.trim());\n}`,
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
  const [judgeMode, setJudgeMode] = useState<JudgeMode>(null);
  const [judgeError, setJudgeError] = useState("");
  const [customInput, setCustomInput] = useState(problem.examples[0]?.input || "");
  const [customExpected, setCustomExpected] = useState(problem.examples[0]?.output || "");
  const [aiHint, setAiHint] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{ timeComplexity?: string; spaceComplexity?: string; } | null>(null);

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
    setJudgeError("");
  }

  function resetCode() {
    setCodeByLanguage((current) => ({
      ...current,
      [language]: starterCode(problem.title, language, problem.examples[0]?.input),
    }));
    setRunState("idle");
    setTestResults([]);
    setJudgeError("");
  }

  async function runTests(tests: TestCase[], nextTab: WorkspaceTab = "tests") {
    setWorkspaceTab("tests");
    setRunState("running");
    setJudgeError("");
    setTestResults(
      tests.map((test) => ({
        ...test,
        status: "pending",
        logs: [],
      }))
    );

    try {
      const res = await fetch("/api/judge/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          code,
          functionName,
          tests,
        }),
      });

      const payload = (await res.json()) as {
        results?: TestResult[];
        supportedMode?: JudgeMode;
        error?: string;
      };

      if (!res.ok || !payload.results) {
        throw new Error(payload.error || "Judge request failed");
      }

      setJudgeMode(payload.supportedMode || null);
      setTestResults(payload.results);
      setRunState(payload.results.every((result) => result.status === "passed") ? "passed" : "failed");
      setWorkspaceTab(nextTab);
      return payload.results;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Judge service is unavailable";
      const failedResults: TestResult[] = tests.map((test) => ({
        ...test,
        status: "error",
        actual: "",
        logs: [],
        error: message,
      }));

      setJudgeError(message);
      setTestResults(failedResults);
      setRunState("error");
      setWorkspaceTab(nextTab);
      return failedResults;
    }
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

  async function getAiHint() {
    setIsAiLoading(true);
    setAiHint("");
    setAiAnalysis(null);
    try {
      const res = await fetch("/api/ai/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, problemTitle: problem.title }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiHint(data.hint);
        setAiAnalysis(data.analysis);
      } else {
        setAiHint(data.error || "Failed to get AI hint.");
      }
    } catch {
      setAiHint("Network error while reaching AI backend.");
    } finally {
      setIsAiLoading(false);
    }
  }

  return (
    <AppLayout>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={`/sheet/${problem.sheetSlug}`}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-transparent px-1 py-1 text-sm text-muted transition-colors hover:text-brand focusable"
        >
          <ArrowLeft size={16} />
          Back to Sheet
        </Link>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => setBookmarked((value) => !value)}
            className={`hover-lift inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium focusable ${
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
              className={`hover-lift col-span-2 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium focusable sm:col-span-1 ${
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

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(440px,1.1fr)] 2xl:grid-cols-[minmax(0,0.86fr)_minmax(520px,1.14fr)]">
        <section className="min-w-0 soft-enter">
          <div className="mb-5">
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h1 className="text-balance text-2xl font-bold text-foreground sm:text-3xl">
                {problem.title}
              </h1>
              <span className={`rounded-md px-2 py-1 text-xs font-medium ${difficultyClass[problem.difficulty]}`}>
                {problem.difficulty}
              </span>
            </div>
            <p className="text-sm text-muted">{problem.topic}</p>
          </div>

          <div className="scroll-fade mb-4 flex gap-1 overflow-x-auto rounded-lg border border-border bg-card/70 p-1">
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
                className={`flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-all focusable ${
                  activeTab === id
                    ? "border border-brand/20 bg-brand/10 text-brand shadow-sm"
                    : "border border-transparent text-muted hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          <div className="clean-panel rounded-lg p-4 sm:p-6">
            {activeTab === "problem" && (
              <div className="space-y-6 soft-enter">
                <div>
                  <h2 className="text-lg font-semibold mb-3">Problem Statement</h2>
                  {renderMarkdown(problem.statement)}
                </div>

                {problem.examples.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold mb-3">Examples</h3>
                    {problem.examples.map((ex, i) => (
                      <div key={i} className="hover-lift mb-4 rounded-lg border border-border bg-accent/50 p-4">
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
                <pre className="scroll-fade rounded-lg border border-border bg-accent/50 p-4 overflow-x-auto text-sm font-mono text-foreground leading-relaxed">
                  <code>{solutionCode}</code>
                </pre>
                {renderMarkdown(problem.solution.replace(/```[\s\S]*?```/g, ""))}
              </div>
            )}
          </div>

          {problem.videoUrl && (
            <div className="mt-5 hidden overflow-hidden rounded-lg border border-border aspect-video bg-black xl:block">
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

        <section className="clean-panel min-w-0 overflow-hidden rounded-lg soft-enter xl:sticky xl:top-20 xl:self-start">
          <div className="flex flex-col gap-3 border-b border-border bg-accent/40 px-3 py-3 sm:px-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-background/30 p-1 lg:flex lg:overflow-x-auto">
              {(
                [
                  { id: "code", label: "Code", icon: Code2 },
                  { id: "tests", label: "Tests", icon: ListChecks },
                  { id: "debug", label: "Debug", icon: Bug },
                  { id: "notes", label: "Notes", icon: StickyNote },
                  { id: "ai", label: "AI Tutor", icon: Sparkles },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWorkspaceTab(id)}
                  className={`inline-flex min-h-9 min-w-0 shrink-0 items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-all focusable sm:text-sm lg:gap-2 lg:px-3 ${
                    workspaceTab === id
                      ? "border border-brand/20 bg-brand/10 text-brand"
                      : "border border-transparent text-muted hover:bg-card hover:text-foreground"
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
                setJudgeError("");
                setJudgeMode(null);
              }}
              className="h-10 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focusable lg:w-40"
            >
              {languages.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {workspaceTab === "code" && (
            <div className="soft-enter">
              <div className="flex flex-col gap-3 border-b border-border px-3 py-3 sm:px-4 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-center gap-2 text-xs text-muted">
                  <FileText size={14} />
                  <span className="truncate">
                    main.{language === "cpp" ? "cpp" : language === "csharp" ? "cs" : language === "javascript" ? "js" : language === "typescript" ? "ts" : language}
                  </span>
                  <span className="hidden sm:inline text-muted/70">•</span>
                  <span className="hidden sm:inline text-muted/70">
                    {usesFunctionMode(language) ? `Expected function: ${functionName}` : "stdin: JSON args"}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 sm:flex sm:justify-end">
                  <button
                    type="button"
                    onClick={resetCode}
                    className="hover-lift inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs text-muted transition-colors hover:bg-accent hover:text-foreground focusable"
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={runSamples}
                    disabled={runState === "running"}
                    className="hover-lift inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand bg-brand px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60 focusable"
                  >
                    {runState === "running" ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                    Run
                  </button>
                  <button
                    type="button"
                    onClick={submitSolution}
                    disabled={runState === "running"}
                    className="hover-lift inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-brand/15 disabled:opacity-60 focusable"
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
                className="min-h-[360px] w-full resize-y bg-[#101010] p-3 font-mono text-[13px] leading-6 text-foreground outline-none placeholder:text-muted sm:min-h-[480px] sm:p-4 sm:text-sm xl:min-h-[560px]"
              />
            </div>
          )}

          {workspaceTab === "tests" && (
            <div className="space-y-4 p-3 sm:p-4 soft-enter">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="hover-lift rounded-lg border border-border bg-accent/50 p-4">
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
                    {runState === "error" && "Judge Error"}
                  </p>
                </div>
                <div className="hover-lift rounded-lg border border-border bg-accent/50 p-4">
                  <p className="text-xs text-muted">Passed</p>
                  <p className="mt-1 text-sm font-semibold text-green-400">{passedCount}</p>
                </div>
                <div className="hover-lift rounded-lg border border-border bg-accent/50 p-4">
                  <p className="text-xs text-muted">Failed</p>
                  <p className="mt-1 text-sm font-semibold text-red-400">{failedCount}</p>
                </div>
              </div>

              {(judgeMode || judgeError) && (
                <div className={`rounded-lg border p-4 text-sm leading-6 ${
                  judgeError
                    ? "border-red-500/30 bg-red-500/10 text-red-200"
                    : "border-brand/30 bg-brand/10 text-brand"
                }`}>
                  {judgeError ||
                    (judgeMode === "function"
                      ? "Remote judge is running this like a LeetCode function against the sample cases."
                      : "Remote judge is running this language in stdin mode. Read JSON args from stdin and print the final answer.")}
                </div>
              )}

              {displayedResults.map((result) => (
                <div key={result.id} className="hover-lift rounded-lg border border-border bg-card/70 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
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
            <div className="space-y-4 p-3 sm:p-4 soft-enter">
              <div className="rounded-lg border border-border bg-accent/50 p-4">
                <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="text-sm font-semibold text-foreground">Custom Test</h3>
                  <button
                    type="button"
                    onClick={runCustomCase}
                    disabled={runState === "running"}
                    className="hover-lift inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-brand bg-brand px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60 focusable sm:w-auto"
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
                    className="min-h-24 w-full resize-y rounded-lg border border-border bg-card p-3 font-mono text-xs text-foreground outline-none focusable"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-muted">Expected output</span>
                  <input
                    value={customExpected}
                    onChange={(event) => setCustomExpected(event.target.value)}
                    className="h-10 w-full rounded-lg border border-border bg-card px-3 font-mono text-xs text-foreground outline-none focusable"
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
            <div className="p-3 sm:p-4 soft-enter">
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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
                className="min-h-[320px] w-full resize-y rounded-lg border border-border bg-accent/50 p-4 text-sm leading-6 text-foreground outline-none placeholder:text-muted focusable sm:min-h-[420px]"
              />
            </div>
          )}

          {workspaceTab === "ai" && (
            <div className="p-3 sm:p-4 soft-enter flex flex-col h-[500px]">
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Sparkles size={16} className="text-brand" /> AlgoPrep AI Tutor
                  </h3>
                  <p className="text-xs text-muted mt-1">Get personalized hints and complexity analysis.</p>
                </div>
                <button
                  type="button"
                  onClick={getAiHint}
                  disabled={isAiLoading}
                  className="hover-lift inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-brand bg-brand px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-60 focusable"
                >
                  {isAiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  Analyze My Code
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 scroll-fade space-y-4">
                {!aiHint && !isAiLoading && (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6 text-muted">
                    <Sparkles size={32} className="mb-3 opacity-50" />
                    <p className="text-sm">Stuck on {problem.title}?</p>
                    <p className="text-xs mt-1">Click &quot;Analyze My Code&quot; and our AI will look at your current approach and give you a conceptual hint.</p>
                  </div>
                )}
                {isAiLoading && (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6 text-muted">
                     <Loader2 size={24} className="animate-spin mb-3 text-brand" />
                     <p className="text-sm animate-pulse">AI is reading your code...</p>
                  </div>
                )}
                {aiHint && !isAiLoading && (
                  <div className="soft-enter space-y-4">
                    <div className="rounded-lg border border-brand/30 bg-brand/5 p-4">
                      <p className="text-sm text-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: aiHint.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") }} />
                    </div>
                    {aiAnalysis && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-lg border border-border bg-accent/40 p-3 text-center">
                          <p className="text-xs text-muted mb-1">Inferred Time</p>
                          <p className="text-sm font-mono font-bold text-foreground">{aiAnalysis.timeComplexity || "N/A"}</p>
                        </div>
                        <div className="rounded-lg border border-border bg-accent/40 p-3 text-center">
                          <p className="text-xs text-muted mb-1">Inferred Space</p>
                          <p className="text-sm font-mono font-bold text-foreground">{aiAnalysis.spaceComplexity || "N/A"}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {problem.videoUrl && (
        <div className="mt-5 overflow-hidden rounded-lg border border-border aspect-video bg-black xl:hidden">
          <iframe
            src={problem.videoUrl}
            title={`${problem.title} video solution`}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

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
