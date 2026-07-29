"use client";

import { Category } from "@/data/content";
import {
  BookOpenCheck,
  BriefcaseBusiness,
  Database,
  LayoutGrid,
  Network,
  PenTool,
  Trophy,
  Workflow,
} from "lucide-react";

interface CategoryTabsProps {
  categories: { id: Category; label: string; count?: number }[];
  active: Category | "all";
  onChange: (category: Category | "all") => void;
  totalCount?: number;
}

const categoryIcons = {
  "dsa-sheets": Workflow,
  "interview-experience": BriefcaseBusiness,
  "core-cs": Database,
  "system-design": Network,
  "dsa-playlist": BookOpenCheck,
  "competitive-programming": Trophy,
  blogs: PenTool,
};

export default function CategoryTabs({
  categories,
  active,
  onChange,
  totalCount,
}: CategoryTabsProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Explore Tracks</h2>
        <span className="hidden text-xs text-muted sm:inline">{totalCount ?? categories.length} resources</span>
      </div>
      <div className="scroll-fade flex gap-2 overflow-x-auto rounded-lg border border-border bg-card/70 p-1.5">
        <button
          type="button"
          onClick={() => onChange("all")}
          className={`focusable inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition-all ${
            active === "all" ? "border-brand/30 bg-brand/10 text-brand" : "border-transparent text-muted hover:bg-accent hover:text-foreground"
          }`}
        >
          <LayoutGrid size={16} />
          All
          {typeof totalCount === "number" && <span className="rounded bg-background/60 px-1.5 py-0.5 text-[11px]">{totalCount}</span>}
        </button>
        {categories.map((cat) => (
          (() => {
            const Icon = categoryIcons[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChange(cat.id)}
                className={`focusable inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md border px-3.5 py-2 text-sm font-medium transition-all ${
                  active === cat.id
                    ? "border-brand/30 bg-brand/10 text-brand"
                    : "border-transparent text-muted hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon size={16} />
                {cat.label}
                {typeof cat.count === "number" && (
                  <span className="rounded bg-background/60 px-1.5 py-0.5 text-[11px]">{cat.count}</span>
                )}
              </button>
            );
          })()
        ))}
      </div>
    </div>
  );
}
