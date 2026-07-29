"use client";

import { useState, useMemo } from "react";
import AppLayout from "@/components/AppLayout";
import CategoryTabs from "@/components/CategoryTabs";
import SheetCard from "@/components/SheetCard";
import LoginBanner from "@/components/LoginBanner";
import { categories, sheets, Category } from "@/data/content";

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");

  const filteredSheets = useMemo(() => {
    if (activeCategory === "all") return sheets;
    return sheets.filter((s) => s.category === activeCategory);
  }, [activeCategory]);

  const groupedSheets = useMemo(() => {
    if (activeCategory !== "all") {
      return [{ label: categories.find((c) => c.id === activeCategory)?.label || "", items: filteredSheets }];
    }
    return categories.map((cat) => ({
      label: cat.label,
      items: sheets.filter((s) => s.category === cat.id),
    })).filter((g) => g.items.length > 0);
  }, [activeCategory, filteredSheets]);

  return (
    <AppLayout>
      <LoginBanner />

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
          Home
        </h1>
        <p className="text-muted text-sm">
          Explore DSA sheets, playlists, and interview prep resources
        </p>
      </div>

      <div className="mb-8">
        <CategoryTabs
          categories={categories}
          active={activeCategory}
          onChange={setActiveCategory}
        />
      </div>

      <div className="space-y-10">
        {groupedSheets.map((group) => (
          <section key={group.label}>
            <h2 className="text-lg font-semibold text-foreground mb-4 pb-2 border-b border-border">
              {group.label}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {group.items.map((sheet) => (
                <SheetCard key={sheet.slug} sheet={sheet} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppLayout>
  );
}
