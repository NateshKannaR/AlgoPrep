"use client";

import { Category } from "@/data/content";

interface CategoryTabsProps {
  categories: { id: Category; label: string }[];
  active: Category | "all";
  onChange: (category: Category | "all") => void;
}

export default function CategoryTabs({
  categories,
  active,
  onChange,
}: CategoryTabsProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-foreground">Categories</h2>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onChange("all")}
          className={`category-pill px-4 py-2 rounded-full text-sm border border-border ${
            active === "all" ? "active" : "text-muted"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onChange(cat.id)}
            className={`category-pill px-4 py-2 rounded-full text-sm border border-border ${
              active === cat.id ? "active" : "text-muted"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
