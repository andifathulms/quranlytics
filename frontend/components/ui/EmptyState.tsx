import type { ReactNode } from "react";

import { KhatamPattern } from "@/components/brand/Pattern";
import { cn } from "@/lib/cn";

// Friendly "nothing here" surface with optional icon + call to action.
export function EmptyState({
  title,
  description,
  icon,
  action,
  className = "",
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center overflow-hidden rounded-xl border border-border bg-surface px-6 py-10 text-center",
        className,
      )}
    >
      <KhatamPattern
        id="ql-khatam-empty"
        className="text-fg opacity-[0.04] [mask-image:radial-gradient(circle_at_center,black,transparent_75%)]"
      />
      {icon && <div className="relative mb-3 text-3xl text-gold-ink">{icon}</div>}
      <h3 className="relative font-display text-lg font-semibold text-fg">{title}</h3>
      {description && (
        <div className="relative mt-1 max-w-md text-sm text-muted">{description}</div>
      )}
      {action && <div className="relative mt-4">{action}</div>}
    </div>
  );
}
