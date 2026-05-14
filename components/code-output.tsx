"use client";

import * as React from "react";
import { CopyButton } from "./copy-button";
import { cn } from "@/lib/utils";

interface CodeOutputProps {
  value: string;
  title?: string;
  language?: string;
  className?: string;
  emptyText?: string;
}

export function CodeOutput({
  value,
  title,
  language,
  className,
  emptyText = "Output will appear here",
}: CodeOutputProps) {
  return (
    <div className={cn("rounded-lg border bg-muted/40", className)}>
      <div className="flex items-center justify-between gap-2 border-b px-4 py-2">
        <div className="text-xs font-medium text-muted-foreground">
          {title || (language ? language.toUpperCase() : "Output")}
        </div>
        <CopyButton value={value} />
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono whitespace-pre min-h-[60px]">
        {value || (
          <span className="text-muted-foreground italic">{emptyText}</span>
        )}
      </pre>
    </div>
  );
}
