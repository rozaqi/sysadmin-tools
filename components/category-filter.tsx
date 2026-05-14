"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CategoryFilterProps {
  categories: readonly string[];
  active: string;
  onChange: (cat: string) => void;
}

export function CategoryFilter({
  categories,
  active,
  onChange,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => {
        const isActive = active === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-full border transition-colors",
              isActive
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background hover:bg-accent border-border text-foreground"
            )}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
