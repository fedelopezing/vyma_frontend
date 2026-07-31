import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  title: string;
  url?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
  action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, breadcrumbs, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 mb-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-[10px] font-mono tracking-wider uppercase text-muted-foreground/60">
        {breadcrumbs.map((item, index) => (
          <span key={index} className="flex items-center gap-1.5">
            {item.url ? (
              <Link href={item.url} className="hover:text-primary transition-colors duration-200">
                {item.title}
              </Link>
            ) : (
              <span className="text-muted-foreground/50">{item.title}</span>
            )}
            {index < breadcrumbs.length - 1 && (
              <ChevronRight className="w-3 h-3 text-muted-foreground/30" />
            )}
          </span>
        ))}
      </nav>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-foreground font-sans leading-none">
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted-foreground/80 text-sm lg:text-base max-w-2xl font-light leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
}
