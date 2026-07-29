import Link from "next/link";
import { Sheet } from "@/data/content";
import { ArrowRight, ListChecks } from "lucide-react";

export default function SheetCard({ sheet }: { sheet: Sheet }) {
  return (
    <Link href={`/sheet/${sheet.slug}`} className="block group">
      <div className={`glass-card rounded-xl p-5 h-full bg-gradient-to-br ${sheet.gradient}`}>
        <div className="flex items-start justify-between mb-4">
          <span className="text-2xl">{sheet.icon}</span>
          <ArrowRight
            size={18}
            className="text-muted group-hover:text-brand group-hover:translate-x-1 transition-all"
          />
        </div>

        <h3 className="text-base font-semibold text-foreground mb-1.5 group-hover:text-brand transition-colors">
          {sheet.title}
        </h3>
        <p className="text-sm text-muted leading-relaxed mb-4 line-clamp-2">
          {sheet.description}
        </p>

        <div className="mt-auto">
          {sheet.buttonType === "sheet-track" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-brand/10 text-brand text-xs font-medium">
              <ListChecks size={14} />
              SheetTrack
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border text-xs text-muted group-hover:border-brand/30 group-hover:text-brand transition-colors">
              Start Learning
              <ArrowRight size={12} />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
