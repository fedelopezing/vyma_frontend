"use client";

import { type LucideIcon } from "lucide-react";

export interface StatItem {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  bg: string;
}

export interface StatsBannerProps {
  items: StatItem[];
  isLoading?: boolean;
}

export function StatsBanner({ items, isLoading = false }: StatsBannerProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[68px] rounded-xl border border-border/50 bg-card animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map(({ label, value, icon: Icon, color, bg }) => (
        <div
          key={label}
          className="relative flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-3.5 overflow-hidden transition-all duration-200 hover:border-border hover:shadow-sm"
        >
          {/* Subtle gradient accent */}
          <div
            className={`absolute inset-y-0 left-0 w-0.5 rounded-l-xl ${bg.replace("/10", "/60")}`}
          />
          <div
            className={`flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-lg ${bg}`}
          >
            <Icon className={`w-4 h-4 ${color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide leading-none mb-1">
              {label}
            </p>
            <p className="text-xl font-bold text-foreground leading-none truncate">{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
