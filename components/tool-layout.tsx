import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getToolBySlug } from "@/lib/tools";

interface ToolLayoutProps {
  slug: string;
  children: React.ReactNode;
}

export function ToolLayout({ slug, children }: ToolLayoutProps) {
  const tool = getToolBySlug(slug);
  if (!tool) {
    return (
      <div className="container py-12">
        <p>Tool not found.</p>
      </div>
    );
  }
  const Icon = tool.icon;

  return (
    <div className="container py-8 md:py-12">
      <Link
        href="/"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to all tools
      </Link>

      <div className="flex items-start gap-4 mb-8">
        <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary shrink-0">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {tool.name}
            </h1>
            <span className="inline-flex items-center rounded-full border bg-secondary/40 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              {tool.category}
            </span>
          </div>
          <p className="text-muted-foreground mt-1">{tool.description}</p>
        </div>
      </div>

      <div className="space-y-6">{children}</div>
    </div>
  );
}
