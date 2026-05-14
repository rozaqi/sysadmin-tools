"use client";

import * as React from "react";
import { tools, categories } from "@/lib/tools";
import { ToolCard } from "@/components/tool-card";
import { SearchInput } from "@/components/search-input";
import { CategoryFilter } from "@/components/category-filter";

export default function HomePage() {
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<string>("All");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      const matchesCategory =
        activeCategory === "All" || t.category === activeCategory;
      const matchesQuery =
        q === "" ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [query, activeCategory]);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div
          className="absolute inset-0 -z-10 opacity-60 dark:opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 0%, hsl(var(--primary) / 0.15), transparent 50%), radial-gradient(circle at 80% 100%, hsl(var(--primary) / 0.10), transparent 50%)",
          }}
        />
        <div className="container py-14 md:py-20 text-center">
          <span className="inline-flex items-center rounded-full border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground mb-5">
            For SysAdmins, DevOps, Network &amp; Security Engineers
          </span>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            Professional SysAdmin Tools
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            A comprehensive collection of professional network and system
            administration tools designed for speed, accuracy, and reliability.
          </p>

          <div className="mt-8 max-w-xl mx-auto">
            <SearchInput
              placeholder="Search tools..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Filter + grid */}
      <section className="container py-8 md:py-12">
        <CategoryFilter
          categories={categories}
          active={activeCategory}
          onChange={setActiveCategory}
        />

        <div className="mt-8">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed py-16 text-center">
              <p className="text-lg font-medium">No tools found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Try a different keyword or category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {filtered.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
