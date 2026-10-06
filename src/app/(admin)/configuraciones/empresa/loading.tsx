import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EmpresaLoadingProps {
  className?: string;
}

export default function EmpresaLoading({ className }: EmpresaLoadingProps = {}) {
  return (
    <div className={cn("p-6 md:p-8 space-y-6", className)}>
      {/* Header Skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      {/* Tabs List Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 p-1 bg-muted/40 border border-border/40 rounded-lg">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full rounded-md" />
        ))}
      </div>

      {/* Main Card Skeleton */}
      <Card className="border border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
