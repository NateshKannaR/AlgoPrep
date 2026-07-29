import Link from "next/link";
import { Sheet } from "@/data/content";
import {
  ArrowRight,
  Binary,
  BookOpenCheck,
  Boxes,
  BrainCircuit,
  BriefcaseBusiness,
  Code2,
  Database,
  FileText,
  GitBranch,
  GraduationCap,
  Layers3,
  ListChecks,
  Network,
  PenTool,
  RadioTower,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";

const iconByCategory = {
  "dsa-sheets": ListChecks,
  "interview-experience": BriefcaseBusiness,
  "core-cs": Database,
  "system-design": Network,
  "dsa-playlist": BrainCircuit,
  "competitive-programming": Trophy,
  blogs: PenTool,
};

const iconBySlug: Record<string, typeof ListChecks> = {
  "a2z-sheet": Route,
  "blind-75": ShieldCheck,
  "sde-sheet": BriefcaseBusiness,
  "striver-79": Sparkles,
  "cn-sheet": RadioTower,
  "dbms-sheet": Database,
  "os-sheet": Layers3,
  "system-design-sheet": Network,
  array: Boxes,
  "arrays-intro": Boxes,
  "binary-search": Search,
  "dynamic-programming": BrainCircuit,
  graphs: GitBranch,
  "linked-lists": GitBranch,
  "linked-list": GitBranch,
  recursion: Route,
  "stack-and-queue": Layers3,
  strings: FileText,
  string: FileText,
  trees: GitBranch,
  "cp-sheet": Trophy,
  "intro-to-dsa": GraduationCap,
  "binary-search-tree": GitBranch,
  "binary-tree": GitBranch,
  "bit-manipulation": Binary,
  cpp: Code2,
  java: Code2,
  javascript: Code2,
  python: Code2,
  "cs-core": BookOpenCheck,
  "data-structures": Boxes,
  greedy: Sparkles,
  hashing: Database,
  heap: Layers3,
};

export default function SheetCard({ sheet }: { sheet: Sheet }) {
  const Icon = iconBySlug[sheet.slug] || iconByCategory[sheet.category] || BookOpenCheck;
  const isTrack = sheet.buttonType === "sheet-track";

  return (
    <Link href={`/sheet/${sheet.slug}`} className="group block h-full">
      <div className={`relative h-full overflow-hidden rounded-lg border border-border bg-gradient-to-br ${sheet.gradient} p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-2xl hover:shadow-black/30`}>
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <div className="mb-5 flex items-start justify-between">
          <span className="grid h-11 w-11 place-items-center rounded-lg border border-white/10 bg-background/35 text-brand shadow-inner">
            <Icon size={21} />
          </span>
          <ArrowRight
            size={18}
            className="text-muted transition-all group-hover:translate-x-1 group-hover:text-brand"
          />
        </div>

        <h3 className="mb-2 text-base font-semibold text-foreground transition-colors group-hover:text-brand">
          {sheet.title}
        </h3>
        <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-muted">
          {sheet.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3">
          {isTrack ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand">
              <ListChecks size={14} />
              SheetTrack
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted transition-colors group-hover:border-brand/30 group-hover:text-brand">
              Start Learning
              <ArrowRight size={12} />
            </span>
          )}
          <span className="h-1.5 w-1.5 rounded-full bg-brand/70 shadow-[0_0_18px_rgba(234,118,63,0.8)]" />
        </div>
      </div>
    </Link>
  );
}
