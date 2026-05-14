"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Tool } from "@/lib/tools";

interface ToolCardProps {
  tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
  const Icon = tool.icon;
  return (
    <Card className="group h-full flex flex-col transition-all hover:shadow-md hover:border-primary/40 animate-fade-in">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center justify-center h-11 w-11 rounded-lg bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <span className="inline-flex items-center rounded-full border bg-secondary/40 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {tool.category}
          </span>
        </div>
        <CardTitle className="pt-3 text-base">{tool.name}</CardTitle>
        <CardDescription>{tool.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <Link
          href={`/tools/${tool.slug}`}
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "w-full group-hover:bg-primary group-hover:text-primary-foreground"
          )}
        >
          Open Tool
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}
