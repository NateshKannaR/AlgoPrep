"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { useAuth } from "@/components/AuthProvider";
import { BarChart3, CheckCircle2, Loader2 } from "lucide-react";

interface ProgressData {
  solvedCount: number;
  totalProblems: number;
  bySheet: Record<string, number>;
}

export default function ProgressPage() {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<ProgressData | null>(null);

  useEffect(() => {
    if (!user) return;

    let active = true;

    fetch("/api/progress")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setProgress(data);
      })
      .catch(() => {
        if (!active) return;
        setProgress({ solvedCount: 0, totalProblems: 0, bySheet: {} });
      });

    return () => {
      active = false;
    };
  }, [user]);

  if (authLoading || (user && !progress)) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-brand" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="max-w-md mx-auto text-center py-16">
          <BarChart3 size={48} className="mx-auto text-muted mb-4" />
          <h1 className="text-2xl font-bold mb-2">Track Your Progress</h1>
          <p className="text-muted mb-6">Login to see your solved problems and stats.</p>
          <Link
            href="/login"
            className="inline-flex px-6 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium"
          >
            Login
          </Link>
        </div>
      </AppLayout>
    );
  }

  const pct =
    progress && progress.totalProblems > 0
      ? Math.round((progress.solvedCount / progress.totalProblems) * 100)
      : 0;

  return (
    <AppLayout>
      <h1 className="text-2xl font-bold mb-2">Your Progress</h1>
      <p className="text-muted text-sm mb-8">Welcome back, {user.name}!</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <div className="p-5 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted mb-1">Problems Solved</p>
          <p className="text-3xl font-bold text-brand">
            {progress?.solvedCount ?? 0}
          </p>
        </div>
        <div className="p-5 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted mb-1">Total Problems</p>
          <p className="text-3xl font-bold">{progress?.totalProblems ?? 0}</p>
        </div>
        <div className="p-5 rounded-xl border border-border bg-card">
          <p className="text-sm text-muted mb-1">Completion</p>
          <p className="text-3xl font-bold">{pct}%</p>
        </div>
      </div>

      <div className="w-full h-2 rounded-full bg-accent mb-8 overflow-hidden">
        <div
          className="h-full bg-brand transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {progress && Object.keys(progress.bySheet).length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Progress by Sheet</h2>
          <div className="space-y-3">
            {Object.entries(progress.bySheet).map(([sheet, count]) => (
              <Link
                key={sheet}
                href={`/sheet/${sheet}`}
                className="flex items-center justify-between p-4 rounded-xl border border-border hover:border-brand/30 transition-colors"
              >
                <span className="font-medium capitalize">
                  {sheet.replace(/-/g, " ")}
                </span>
                <span className="flex items-center gap-2 text-brand text-sm">
                  <CheckCircle2 size={16} />
                  {count} solved
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
