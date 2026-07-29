import { NextRequest, NextResponse } from "next/server";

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

interface JudgeTest {
  id: string;
  label: string;
  input: string;
  expected: string;
  source: "sample" | "custom";
}

interface PistonResponse {
  run?: {
    stdout?: string;
    stderr?: string;
    output?: string;
    code?: number | null;
    signal?: string | null;
    message?: string | null;
    status?: string | null;
    wall_time?: number;
  };
  compile?: {
    stdout?: string;
    stderr?: string;
    output?: string;
    code?: number | null;
    signal?: string | null;
    message?: string | null;
    status?: string | null;
  };
  message?: string;
}

const runtimeByLanguage: Record<LanguageId, { language: string; extension: string }> = {
  javascript: { language: "javascript", extension: "js" },
  typescript: { language: "typescript", extension: "ts" },
  python: { language: "python", extension: "py" },
  java: { language: "java", extension: "java" },
  cpp: { language: "cpp", extension: "cpp" },
  c: { language: "c", extension: "c" },
  csharp: { language: "csharp", extension: "cs" },
  go: { language: "go", extension: "go" },
  rust: { language: "rust", extension: "rs" },
};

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

function normalizeOutput(value: string) {
  return value.trim().replace(/\r\n/g, "\n");
}

function sameOutput(actual: string, expected: string) {
  const normalizedActual = normalizeOutput(actual);
  const normalizedExpected = normalizeOutput(expected);

  try {
    return JSON.stringify(JSON.parse(normalizedActual)) === JSON.stringify(parseValue(normalizedExpected));
  } catch {
    return normalizedActual === normalizedExpected;
  }
}

function buildRunnableCode(language: LanguageId, code: string, functionName: string, test: JudgeTest) {
  const argsJson = JSON.stringify(parseInputArgs(test.input));

  if (language === "javascript" || language === "typescript") {
    return `${code}

const __args = ${argsJson};
const __format = (value) => {
  if (typeof value === "undefined") return "undefined";
  if (typeof value === "string") return value;
  return JSON.stringify(value);
};
Promise.resolve(${functionName}(...__args))
  .then((value) => console.log(__format(value)))
  .catch((error) => {
    console.error(error && error.stack ? error.stack : String(error));
    process.exit(1);
  });`;
  }

  if (language === "python") {
    return `${code}

import json
import sys

__args = json.loads(${JSON.stringify(argsJson)})
try:
    __result = ${functionName}(*__args)
    print(json.dumps(__result, separators=(",", ":")))
except Exception as exc:
    print(f"{type(exc).__name__}: {exc}", file=sys.stderr)
    raise`;
  }

  return code;
}

async function executeOnPiston(language: LanguageId, code: string, stdin: string) {
  const runtime = runtimeByLanguage[language];
  const endpoint = process.env.PISTON_API_URL || "https://emkc.org/api/v2/piston/execute";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (process.env.PISTON_API_KEY) {
    headers.Authorization = `Bearer ${process.env.PISTON_API_KEY}`;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      language: runtime.language,
      version: "*",
      files: [{ name: `main.${runtime.extension}`, content: code }],
      stdin,
      compile_timeout: 6000,
      run_timeout: 3000,
      compile_cpu_time: 6000,
      run_cpu_time: 3000,
      run_memory_limit: 128_000_000,
    }),
  });

  const payload = (await response.json()) as PistonResponse;

  if (!response.ok) {
    throw new Error(payload.message || "Judge service rejected the request");
  }

  return payload;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      language?: LanguageId;
      code?: string;
      functionName?: string;
      tests?: JudgeTest[];
    };

    if (!body.language || !runtimeByLanguage[body.language] || !body.code || !body.functionName) {
      return NextResponse.json({ error: "Language, code, and functionName are required" }, { status: 400 });
    }

    const tests = body.tests?.slice(0, 8) || [];
    if (tests.length === 0) {
      return NextResponse.json({ error: "At least one test case is required" }, { status: 400 });
    }

    const results = [];

    for (const test of tests) {
      const startedAt = Date.now();
      const stdin = JSON.stringify(parseInputArgs(test.input));
      const runnableCode = buildRunnableCode(body.language, body.code, body.functionName, test);

      try {
        const output = await executeOnPiston(body.language, runnableCode, stdin);
        const compileOutput = output.compile?.output || output.compile?.stderr || "";
        const runOutput = output.run?.stdout || "";
        const runError = output.run?.stderr || output.run?.message || output.run?.status || "";
        const error = compileOutput || runError;
        const actual = normalizeOutput(runOutput);

        results.push({
          ...test,
          status: error || output.run?.code ? "error" : sameOutput(actual, test.expected) ? "passed" : "failed",
          actual,
          logs: [],
          error: error || undefined,
          runtimeMs: output.run?.wall_time ? Math.round(output.run.wall_time) : Date.now() - startedAt,
        });
      } catch (error) {
        results.push({
          ...test,
          status: "error",
          actual: "",
          logs: [],
          error: error instanceof Error ? error.message : "Judge request failed",
          runtimeMs: Date.now() - startedAt,
        });
      }
    }

    return NextResponse.json({
      results,
      supportedMode:
        body.language === "javascript" || body.language === "typescript" || body.language === "python"
          ? "function"
          : "stdin",
    });
  } catch (error) {
    console.error("Judge run error:", error);
    return NextResponse.json({ error: "Failed to run code" }, { status: 500 });
  }
}
