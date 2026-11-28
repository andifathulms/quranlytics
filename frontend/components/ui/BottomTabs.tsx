"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/lib/auth/AuthContext";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/Icon";

// Opens GlobalSearch from anywhere (it listens for this event).
export const OPEN_SEARCH_EVENT = "quranlytics:open-search";

type Tab = {
  label: string;
  href?: string;
  match: (p: string) => boolean;
  icon: React.ReactNode;
  onClick?: () => void;
};


const READ_PREFIXES = ["/juz", "/page"];
const ANALYZE_PREFIXES = ["/analyze", "/explore", "/semantic", "/themes", "/discoveries"];
const REVIEW_PREFIXES = ["/review", "/saved"];
const ME_PREFIXES = ["/dashboard", "/account", "/u/"];

// Bottom tab bar for phones: the four things people do, always one tap away.
// Hidden on md+ where the header navigation has room.
export function BottomTabs() {
  const pathname = usePathname();
  const { user } = useAuth();

  const starts = (prefixes: string[]) => (p: string) =>
    prefixes.some((x) => p.startsWith(x));
  const isSurah = (p: string) => /^\/\d+$/.test(p);

  const tabs: Tab[] = [
    {
      label: "Read",
      href: "/",
      match: (p) => p === "/" || isSurah(p) || starts(READ_PREFIXES)(p),
      icon: <Icon name="read" />,
    },
    {
      label: "Search",
      match: () => false,
      onClick: () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT)),
      icon: <Icon name="search" />,
    },
    {
      label: "Review",
      href: "/review",
      match: starts(REVIEW_PREFIXES),
      icon: <Icon name="review" />,
    },
    {
      label: "Analyze",
      href: "/analyze",
      match: starts(ANALYZE_PREFIXES),
      icon: <Icon name="analyze" />,
    },
    {
      label: "Me",
      href: user ? "/dashboard" : "/account",
      match: starts(ME_PREFIXES),
      icon: <Icon name="me" />,
    },
  ];

  const cls = (active: boolean) =>
    cn(
      "flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-[0.68rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
      active ? "font-semibold text-fg" : "text-muted",
    );

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex">
        {tabs.map((t) => {
          const active = t.match(pathname);
          return (
            <li key={t.label} className="flex flex-1">
              {t.href ? (
                <Link
                  href={t.href}
                  className={cls(active)}
                  aria-current={active ? "page" : undefined}
                >
                  {t.icon}
                  {t.label}
                </Link>
              ) : (
                <button type="button" onClick={t.onClick} className={cls(false)}>
                  {t.icon}
                  {t.label}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
